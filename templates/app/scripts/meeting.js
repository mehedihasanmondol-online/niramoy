// add item
app.register.controller("meeting",['$scope','$http','$rootScope','service','$location','$route','$timeout','$routeParams',function ($scope,$http,$rootScope,service,$location,$route,$timeout,$routeParams) {
    altair_main_sidebar.hide_sidebar();
    $scope.ringing = 0;
    $scope.call_on = 0;
    $scope.caller_info = {};
    $scope.caller_id = null;
    $scope.message = "Incoming call...";
    $scope.call_time = "00:00";
    $scope.players = {
        ringing: document.getElementById("ringing"),
        busy: document.getElementById("busy"),
        disconnect: document.getElementById("disconnect"),
        receiving: document.getElementById("receiving"),
    };
    $scope.player_off = function(){
        for (let key in $scope.players){
            $scope.players[key].pause();
        }
    };
    $scope.player_on = function(player_name, repeat_time=1){
        $scope.player_off();
        let player = $scope.players[player_name];
        player.play();
        let total_play = 1;
        player.addEventListener("ended",function () {
            if (total_play < repeat_time){
                player.play();
                total_play++;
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
            callEnd($scope.caller_id);
        }
        switchOffVideoAudio();

    };
    $scope.call_reject = function(server_notify=true){
        $scope.player_on("disconnect",1);
        $scope.ringing = 0;
        $scope.call_on = 0;
        $scope.message = "Wating for incoming call...";
        if (server_notify){
            callReject($scope.caller_id);
        }
        switchOffVideoAudio();

    };

    $scope.call_receive = function(){
        $scope.call_time = 0;
        totalSeconds = 0;
        $scope.player_off();
        $scope.ringing = 0;
        $scope.call_on = 1;
        receiveCall($scope.caller_id);
        $scope.message = "";
        $scope.start_timer();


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
            Models.script_load('templates/app/webrtc/receiver.js',function () {
                $timeout(function () {
                    $scope.video_area_assign();
                    socketInitiate(function (connection) {
                        // connection.send(JSON.stringify({
                        //     username: $routeParams.doctor_id,
                        //     type:'get_incoming_call'
                        // }));

                        connection.send(JSON.stringify({
                            username: $routeParams.doctor_id,
                            type:'store_receiver'
                        }));

                    },function (event) {
                        const response_data = JSON.parse(event.data);
                        if (response_data.type === "incoming_calls"){
                            const callers = response_data.list;
                            Models.request_sender($http,"get","controllers_by_member_id",function (response) {
                                if (response.find_data !== undefined){
                                    $scope.caller_info = Models.filter_in_array(response.find_data,{member_id:callers[0]});
                                    if (callers.length === 1){
                                        $scope.ringing = 1;
                                        $scope.player_on("receiving",50);
                                        $scope.caller_id = callers[0];
                                        $scope.message = "Incoming call...";
                                    }

                                }
                            },["'"+callers+"'"]);

                        }
                        else if (response_data.type === "call_ended"){
                            $scope.$apply(function () {
                                $scope.call_end(false);
                            });

                        }
                        else if (response_data.type === "call_reject"){
                            $scope.$apply(function () {
                                $scope.call_reject(false);
                            });
                        }

                    })
                });
            })
        });

    });
}]);
