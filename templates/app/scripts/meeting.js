// add item
app.register.controller("meeting",['$scope','$http','$rootScope','service','$location','$route','$timeout','$routeParams',function ($scope,$http,$rootScope,service,$location,$route,$timeout,$routeParams) {
    altair_main_sidebar.hide_sidebar();
    $scope.ringing = 0;
    $scope.call_on = 0;
    $scope.caller_info = {};
    $scope.join_id = null;
    $scope.meeting_off_switch = 0;
    $scope.message = "Incoming call...";
    $scope.call_time = "00:00";
    $scope.player_switch = 0;
    $scope.interval_action = null;
    $scope.players = {
        ringing: document.getElementById("ringing"),
        busy: document.getElementById("busy"),
        disconnect: document.getElementById("disconnect"),
        receiving: document.getElementById("receiving"),
        balance: document.getElementById("balance"),
    };
    $scope.player_off = function(){
        $scope.player_switch = 0;
        for (let key in $scope.players){
            $scope.players[key].pause();
            $scope.players[key].currentTime = 0;
            $scope.players[key].load();
        }
    };
    $scope.player_on = function(player_name, repeat_time=1,call_back=function () {}){
        $scope.player_off();
        $scope.player_switch = 1;

        let player = $scope.players[player_name];
        player.play();
        let total_play = 1;
        player.addEventListener("ended",function () {
            if (total_play < repeat_time){
                if ($scope.player_switch){
                    player.play();
                }
                else{
                    $scope.player_off();
                }

                total_play++;
            }
            else{
                call_back();
                $scope.$applyAsync(function (){
                    $scope.player_switch = 0;
                });
                $scope.player_off();

            }

        });

    };
    let totalSeconds = 0;
    let timerVar;
    $scope.call_time = 0;
    $scope.countTimer = function() {
        ++totalSeconds;
        let hour = Math.floor(totalSeconds /3600);
        let minute = Math.floor((totalSeconds - hour*3600)/60);
        let seconds = totalSeconds - (hour*3600 + minute*60);
        $scope.$apply(function () {
            $scope.call_time = hour + ":" + minute + ":" + seconds;
        });

    };
    $scope.start_timer = function () {
        timerVar = setInterval($scope.countTimer, 1000);
    };
    $scope.stop_timer = function () {
        clearInterval(timerVar);
    };


    $scope.call_end = function(server_notify=true){
        $scope.player_on("disconnect",1);
        $scope.ringing = 0;
        $scope.call_on = 0;
        $scope.message = "Wating for incoming call...";
        $scope.stop_timer();
        if (server_notify){
            callEnd($scope.join_id);
        }
        $scope.meeting_off_switch = 1;

    };

    $scope.meeting_off = function(){
        $scope.player_on("disconnect",1);
        $scope.ringing = 0;
        $scope.call_on = 0;
        $scope.message = "Wating for incoming call...";
        switchOffVideoAudio();
        connectionOff();
        $scope.meeting_off_switch = 0;
        $rootScope.meeting_switch = 0;
        clearInterval($scope.interval_action);
    };

    $scope.online_status_assign = function(){
        Models.request_sender($http,"update","online_status_assign",function (response) {

        },["'"+$scope.logged_user.user_id+"'"],{pre_loader:false});
    };

    $scope.start_meeting = function(){
        startMeeting();
        $scope.message = "Wating for incoming call...";
        $scope.meeting_off_switch = 1;
        $scope.online_status_assign();
        $scope.interval_action = setInterval(function () {
            $scope.online_status_assign();
        },10000);
        Models.intervals.push({
            key:"online_status_assign",
            id:$scope.interval_action
        });

    };

    $scope.call_reject = function(server_notify=true){
        $scope.player_on("disconnect",1);
        $scope.ringing = 0;
        $scope.call_on = 0;
        $scope.message = "Wating for incoming call...";
        if (server_notify){
            callReject($scope.join_id);
        }
        $scope.meeting_off_switch = 1;

    };

    $scope.call_receive = function(){
        $scope.call_time = 0;
        totalSeconds = 0;
        $scope.player_off();
        $scope.ringing = 0;
        $scope.call_on = 1;
        receiveCall($scope.join_id);
        $scope.message = "";
        $scope.start_timer();
        $scope.meeting_off_switch = 0;
        $timeout(function () {
            if ($scope.call_on){
                Models.request_sender($http,"post","add_call_payment",function (response) {
                    if (!response.status){
                        $scope.call_end(true);
                    }
                },["'"+$scope.join_id+"'"])
            }

        },5000);

    };


    $rootScope.footer_switch = 0;
    $scope.video_area_assign = function () {
        let height_of_window = $(window).height();
        $("#video-call-div").height(height_of_window);
    };


    Models.get_basic_info($http,$rootScope,function () {
        $scope.logged_user = Models.logged_user($rootScope);
        Models.css_load('templates/app/webrtc/style.css',function () {
            Models.multiple_script_loader(['templates/app/webrtc/meeting.js'],function () {
                $timeout(function () {
                    $scope.video_area_assign();
                    socketInitiate($scope.logged_user.user_id,Models.logged_branch_id($rootScope), function (connection) {
                        sendUsername();

                    },function (event) {
                        const response_data = JSON.parse(event.data);
                        if (response_data.type === "user_registered"){
                            $scope.$applyAsync(function () {
                                $scope.start_meeting();
                            });
                        }
                        else if (response_data.type === "incoming_call"){
                            const join_id = response_data.join_id;
                            Models.request_sender($http,"get","controllers_by_user_id",function (response) {
                                if (response.find_data !== undefined && response.find_data.length){
                                    $scope.caller_info = response.find_data[0];
                                    if ($scope.caller_info){
                                        $scope.$applyAsync(function () {
                                            $scope.ringing = 1;
                                            $scope.player_on("receiving",50);
                                            $scope.join_id = join_id;
                                            $scope.message = "Incoming call...";
                                            $scope.meeting_off_switch = 0;
                                        });
                                    }
                                }
                            },["'"+join_id+"'"]);

                        }
                        else if (response_data.type === "call_ended"){
                            $scope.$applyAsync(function () {
                                $scope.call_end(false);
                            });

                        }
                        else if (response_data.type === "call_reject"){
                            $scope.$applyAsync(function () {
                                $scope.call_reject(false);
                            });
                        }



                    })
                });
            })
        });

    });
}]);
