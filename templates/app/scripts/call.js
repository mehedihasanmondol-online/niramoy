// add item
app.register.controller("call",['$scope','$http','$rootScope','service','$location','$route','$timeout','$routeParams',function ($scope,$http,$rootScope,service,$location,$route,$timeout,$routeParams) {
    $scope.ringing = 0;
    $scope.call_on = 0;
    $scope.receiver_info = {};
    $scope.caller_id = null;
    $scope.message = "Outgoing call...";
    $scope.call_time = "00:00";
    $scope.players = {
        ringing: document.getElementById("ringing"),
        busy: document.getElementById("busy"),
        disconnect: document.getElementById("disconnect"),
        receiving: document.getElementById("receiving"),
        vibration: document.getElementById("vibration"),
    };
    $scope.player_off = function(){
        for (let key in $scope.players){
            $scope.players[key].pause();
        }
    };
    $scope.player_on = function(player_name, repeat_time=1,call_back=function () {}){
        $scope.player_off();
        let player = $scope.players[player_name];
        player.play();
        let total_play = 1;
        player.addEventListener("ended",function () {
            if (total_play < repeat_time){
                player.play();
                total_play++;
            }
            else{
                call_back();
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
        $scope.stop_timer();
        if (server_notify){
            callEnd($scope.logged_user.member_id);
        }
        $scope.ringing = 0;
        $scope.call_on = 0;
        $scope.message = "Call ended";

        $timeout(function () {
            // $rootScope.previous_page();
        },2000);
        switchOffVideoAudio();

    };

    $scope.call_reject = function(server_notify=true){
        $scope.player_on("disconnect",1);
        if (server_notify){
            callReject($scope.logged_user.member_id);
        }
        $scope.ringing = 0;
        $scope.call_on = 0;
        $scope.message = "Call rejected";
        $timeout(function () {
            // $rootScope.previous_page();
        },2000);
        switchOffVideoAudio();

    };

    $rootScope.footer_switch = 0;
    $scope.video_area_assign = function () {
        let height_of_window = $(window).height();
        let header_height = $("header").outerHeight();
        let login_card_padding_height = 0;
        let net_content_height = height_of_window - header_height - login_card_padding_height;
        $("#video-call-div").height(net_content_height);
    };

    Models.get_basic_info($http,$rootScope,function () {
        $scope.logged_user = Models.logged_user($rootScope);
        Models.css_load('templates/app/webrtc/style.css',function () {
            Models.script_load('templates/app/webrtc/sender.js',function () {
                $timeout(function () {
                    $scope.video_area_assign();
                    $scope.ringing = 1;
                    socketInitiate($scope.logged_user.member_id,$routeParams.doctor_id,function (connection) {
                        Models.request_sender($http,"get","controllers_by_member_id",function (response) {
                            if (response.find_data !== undefined){
                                $scope.receiver_info = response.find_data[0];
                            }
                        },["'"+$routeParams.doctor_id+"'"]);

                        sendUsername();
                    },
                        function (event) {
                            const response_data = JSON.parse(event.data);
                            if (response_data.type === "answer"){
                                $scope.$apply(function () {
                                    $scope.ringing = 0;
                                    $scope.call_on = 1;
                                    $scope.message = "";
                                    $scope.player_off();
                                    $scope.player_on("vibration",1);
                                    $scope.start_timer();
                                });

                            }
                            else if (response_data.type === "call_ended"){
                                $scope.call_end(false);
                            }
                            else if (response_data.type === "call_reject"){
                                $scope.call_reject(false);
                            }

                            else if (response_data.type === "busy" && response_data.status){
                                $scope.message = "Doctor busy";
                                $scope.ringing = 1;
                                $scope.player_on("busy",3,function () {
                                    $timeout(function () {
                                        $rootScope.previous_page();
                                        $scope.ringing = 0;
                                    },2000);
                                });

                            }
                            else if (response_data.type === "busy" && !response_data.status){
                                $scope.player_on("ringing",50);
                                startCall();
                                $scope.ringing = 1;
                            }

                        })

                });
            })
        });

    });
}]);
