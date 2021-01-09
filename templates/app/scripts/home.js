// Home page
app.register.controller("home",['$scope','$http','$rootScope','service','$location','$route','$timeout',function ($scope,$http,$rootScope,service,$location,$route,$timeout) {
    $scope.loading = true;
    $scope.load_status = 0;
    $scope.page_permission = 1;
    Models.get_basic_info($http,$rootScope,function () {

        if (!Models.logged_user_id($rootScope)){
            // window.location = "login";
            $location.path("/products");
        }

        else{
            if (Models.logged_user_type($rootScope) === "customer_controller"){
                $location.path("/products");
            }
            else{
                let page_permission = Models.permission_of_part("dashboard",$rootScope);
                if (page_permission){
                    Models.request_sender($http,"get","dashboard_data",function (respopnse) {
                        $scope.loading = false;
                        if (respopnse.status){
                            $scope.load_status = 1;
                            $timeout(function () {
                                let target_events = [
                                    {
                                        name: "Sales amounts",
                                        total: respopnse.total_sale.total,
                                        data: respopnse.total_sale.data,
                                        link: "#",
                                        card_type: "peity_visitors",
                                    },
                                    {
                                        name: "Total invoice",
                                        total: respopnse.total_invoice.total,
                                        data: respopnse.total_invoice.data,
                                        link: "#",
                                        card_type: "peity_visitors",
                                    },
                                    {
                                        name: "Total requisition",
                                        total: respopnse.total_recognition.total,
                                        data: respopnse.total_recognition.data,
                                        link: "#",
                                        card_type: "peity_visitors",
                                    },
                                    {
                                        name: "Total bill(local)",
                                        total: respopnse.total_bill.total,
                                        data: respopnse.total_bill.data,
                                        link: "#",
                                        card_type: "peity_visitors",
                                    },

                                ];
                                let peity_chart = Models.peity_charts_init();
                                let card_template = $(".info-card").html();

                                if (card_template !== undefined){
                                    let template_output = Models.compiler(card_template,target_events);
                                    $(".top-cards").html(template_output);
                                    altair_helpers.hierarchical_show();
                                    peity_chart.init();
                                }


                            });

                        }
                        else{
                            $scope.load_status = 2;
                        }
                    })

                }
                else{
                    $scope.loading = 0;
                    $scope.load_status = 1;
                    $scope.page_permission = 0;
                }
            }


        }
    });

}]);
