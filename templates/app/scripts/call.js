// add item
app.register.controller("call",['$scope','$http','$rootScope','service','$location','$route','$timeout','$routeParams',function ($scope,$http,$rootScope,service,$location,$route,$timeout,$routeParams) {
    $scope.ringing = 0;
    $scope.call_on = 0;
    $scope.receiver_info = {};
    $scope.caller_id = null;
    $scope.message = "Outgoing call...";
    $scope.call_time = "00:00";
    $scope.player_switch = 0;
    $scope.players = {
        ringing: document.getElementById("ringing"),
        busy: document.getElementById("busy"),
        disconnect: document.getElementById("disconnect"),
        receiving: document.getElementById("receiving"),
        vibration: document.getElementById("vibration"),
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

    $scope.call_session_off = function(){
        $timeout(function () {
            $rootScope.call_switch = 0;
        },1000);
    };

    $scope.call_ringing = function(branch_id){
        Models.request_sender($http,"get","call_possibility_check",function (response) {
            if (response.status){
                $scope.player_on("ringing",20,function () {
                    $scope.call_reject(true);
                });
                startCall();
                $scope.ringing = 1;
            }
            else{
                $scope.message = "Insufficient balance!";
                $scope.player_on("balance",1,function () {
                    $scope.call_reject(false);
                });

            }
        },["'"+$rootScope.receiver_id+"'","'"+branch_id+"'"]);

    };

    $scope.busy = function(){
        $scope.message = "Doctor busy";
        $scope.ringing = 1;
        $scope.player_on("busy",3,function () {
            $timeout(function () {
                $scope.ringing = 0;
                $scope.call_session_off();
            },2000);
        });
    };

    $scope.answer = function(){
        $scope.ringing = 0;
        $scope.call_on = 1;
        $scope.message = "";
        $scope.player_on("vibration",1);
        $scope.start_timer();
    };
    $scope.call_end = function(server_notify=true){
        $scope.player_on("disconnect",1);
        $scope.stop_timer();
        if (server_notify){
            callEnd($scope.logged_user.member_id);
        }
        $scope.ringing = 0;
        $scope.call_on = 0;
        $scope.message = "Call ended";
        $scope.call_session_off();

    };

    $scope.call_reject = function(server_notify=true){
        $scope.player_on("disconnect",1);
        if (server_notify){
            callReject($scope.logged_user.member_id);
        }
        $scope.ringing = 0;
        $scope.call_on = 0;
        $scope.message = "Call rejected";
        $scope.call_session_off();

    };

    $rootScope.footer_switch = 0;
    $scope.video_area_assign = function () {
        let height_of_window = $(window).height();
        $("#video-call-div").height(height_of_window);
    };

    Models.get_basic_info($http,$rootScope,function () {
        $scope.logged_user = Models.logged_user($rootScope);
        Models.css_load('templates/app/webrtc/style.css',function () {
            Models.multiple_script_loader(['templates/app/webrtc/join.js'],function () {
                $timeout(function () {
                    $scope.video_area_assign();
                    $scope.ringing = 1;
                    socketInitiate($scope.logged_user.user_id,$rootScope.receiver_id,function (connection) {
                        Models.request_sender($http,"get","controllers_by_user_id",function (response) {
                            if (response.find_data !== undefined){
                                $scope.receiver_info = response.find_data[0];
                            }
                        },["'"+$rootScope.receiver_id+"'"]);

                        sendData({
                            type:'get_branch',
                        });

                    },
                        function (event) {
                            const response_data = JSON.parse(event.data);
                            if (response_data.type === "offer"){
                                $scope.$applyAsync(function () {
                                    $scope.answer();
                                })

                            }
                            else if (response_data.type === "call_ended"){

                                $scope.$applyAsync(function () {
                                    $scope.call_end(false);
                                })
                            }
                            else if (response_data.type === "branch"){
                                $scope.$applyAsync(function () {
                                    $scope.call_ringing(response_data.branch_id);
                                })
                            }

                            else if (response_data.type === "call_reject"){

                                $scope.$applyAsync(function () {
                                    $scope.call_reject(false);
                                })
                            }
                            else if (response_data.type === "busy" && response_data.status){
                                $scope.$applyAsync(function () {
                                    $scope.busy();
                                })
                            }


                        })

                });
            })
        });

    });
}]);
