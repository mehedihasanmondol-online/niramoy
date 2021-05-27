// login
app.register.controller("login",['$scope','$http','$rootScope','service','$location','$route','$timeout',function ($scope,$http,$rootScope,service,$location,$route,$timeout) {
    let elements,body,page_content;
    let page_name = Models.page_name($location);
    altair_main_sidebar.hide_sidebar();
    $timeout(function () {
        $(".stickyHeaderBag,.menu_section").addClass("uk-hidden");
        elements = $("#header_main,#sidebar_main");
        body = $("body");
        page_content = $("#page_content");
        // elements.addClass("uk-hidden");
        // page_content.removeAttr("id");
        body.addClass("login_page login_page_v2");

        Models.init_requirement();
        $scope.login_card_in_middle = function () {
            let height_of_window = $(window).height();
            let header_height = $("header").outerHeight();
            let login_card_padding_height = 48;
            let net_content_height = height_of_window - header_height - login_card_padding_height;
            $(".login-card").height(net_content_height);
        };

        $scope.login_card_in_middle();

        $(window).resize(function () {
            if ($(".login_page_info ").length){
                $scope.login_card_in_middle();
            }
        });
        Models.image_size_adjustment();

    });
    $scope.login = function () {
        $rootScope.login($scope,page_content,elements,body,false,function () {
            if ($rootScope.logged_user_type !== 'customer_controller'){
                $rootScope.layout_design = "admin";
            }
            service.branch_selectize_reload();
            let user_instance = Models.get_selectize_instance(".cart-user-search");
            if (user_instance){
                user_instance.trigger("initialize");
            }

        });
    }

}]);
