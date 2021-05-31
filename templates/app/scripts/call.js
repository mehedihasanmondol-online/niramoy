// add item
app.register.controller("call",['$scope','$http','$rootScope','service','$location','$route','$timeout','$routeParams',function ($scope,$http,$rootScope,service,$location,$route,$timeout,$routeParams) {
    $scope.players = {
        ringing: document.getElementById("ringing"),
        busy: document.getElementById("busy"),
        disconnect: document.getElementById("disconnect"),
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
    $scope.call_end = function(){
        $scope.player_on("disconnect",1);
        $timeout(function () {
            $rootScope.previous_page();
        },2000);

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
                    // $scope.player_on("ringing",50);

                    socketInitiate($scope.logged_user.member_id,$routeParams.doctor_id,function (connection) {
                        sendUsername();
                        startCall();
                    })

                });
            })
        });

    });
}]);
