// profile
app.register.controller("profile",['$scope','$http','$rootScope','service','$location','$route','$timeout','$routeParams',function ($scope,$http,$rootScope,service,$location,$route,$timeout,$routeParams) {
    Models.get_basic_info($http,$rootScope,function () {
        let member_id = $routeParams.member_id;


        Models.request_sender($http,"get","controller_info",function (data) {
            $scope.user = data;

            $scope.online_status_check = function (user_id) {
                Models.request_sender($http,"get","online_status_check",function (response) {
                    if (response.find_data !== undefined){
                        let check_user = Models.filter_in_array(response.find_data,{user_id:user_id}) || {
                            user_id:user_id,
                            online:0
                        };
                        $scope.user.online = check_user.online;
                    }
                },["'"+user_id+"'"],{pre_loader:false});
            };

            $scope.online_status_check($scope.user.user_id);
            let checker = setInterval(function () {
                $scope.online_status_check($scope.user.user_id);
            },5000);
            Models.intervals.push({
                key:"online_status_check",
                id:checker
            });


            // console.log(data);
            // reformat joining date for date picker
            let joining_date = $scope.user.joining_date;
            let split = joining_date.split(" ");
            let date = split[0];
            $scope.user.joining_date = date;
            $scope.user_type = Models.id_type_name($scope.user.user_id,$rootScope);
            altair_uikit.reinitialize_grid_margin();
            Models.image_size_adjustment();
            $scope.book_appointment = function (e) {
                if (!Models.logged_user_id($rootScope)){
                    $rootScope.login_suggession(function () {
                        $scope.book_appointment(e);
                    },e);
                    return;
                }
                else{
                    let elem = $(e.target);
                    if (!elem.hasClass(".md-btn")){
                        elem = elem.closest(".md-btn");
                    }
                    let user_id = elem.attr("data-user-id");
                    let branch_id = elem.attr("data-branch-id");
                    let time_range = elem.attr("data-time-range");
                    let other = {
                        data:{
                            user_id:user_id,
                            branch_id:branch_id,
                            time_range:time_range
                        }
                    };
                    Models.request_sender($http,"get","get_appointment_frequencies",function (response) {
                        if (response.find_data !== undefined){

                            if (!response.find_data.length){
                                elem.addClass("disabled").text("Booked");
                            }
                            else{
                                let template = $(".appointment-template").html();
                                if (template !== undefined){
                                    let output = Models.compiler(template,{
                                        times:response.find_data
                                    });
                                    Models.confirm_positive(output,function (modal) {
                                        let dialog = $(modal.dialog);
                                        let active_button = dialog.find("button.uk-active");
                                        other.data.start_time = active_button.attr("data-start-time");
                                        other.data.end_time = active_button.attr("data-end-time");
                                        Models.request_sender($http,"post","set_appointment",function (response) {
                                            if (response.exist !== undefined){
                                                if (response.exist){
                                                    active_button.nextAll("button:not(.disabled):first").click();
                                                    active_button.addClass("disabled");
                                                }
                                            }
                                            if (response.status){
                                                Models.notify("We are successfully set your appointment");
                                                modal.hide();
                                                elem.addClass("disabled");
                                            }
                                        },[],other);
                                    },function () {

                                    },{},true);
                                }
                            }
                        }
                        else{
                            Models.notify("Times not found");
                        }

                    },[],other);
                }
            }

        },["'"+member_id+"'",true]);
    });
}]);
