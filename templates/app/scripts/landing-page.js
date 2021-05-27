// Home page
app.register.controller("landing_page",['$scope','$http','$rootScope','service','$location','$route','$timeout','$routeParams',function ($scope,$http,$rootScope,service,$location,$route,$timeout,$routeParams) {
    $rootScope.footer_switch = 1;
    $rootScope.landing_page_switch = 1;
    Models.get_basic_info($http,$rootScope,function () {

    });

}]);
