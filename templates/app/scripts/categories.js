// branches list
app.register.controller("categories",['$scope','$http','$rootScope','service','$location','$route','$timeout','$routeParams',function ($scope,$http,$rootScope,service,$location,$route,$timeout,$routeParams) {
    $scope.page_title = "Categories";
    Models.get_basic_info($http,$rootScope,function (data) {
        Models.request_sender($http,"get","product_sections",function (section_data) {
            $scope.sections_loaded = true;
            // console.log(section_data);
            if (section_data.find_data !== undefined){
                $scope.sections = section_data.find_data;
                $scope.speciality_sections = Models.filter_in_array(section_data.find_data,{
                    layout_type:"block"
                },true);
                $timeout(function () {
                    Models.image_size_adjustment();
                });
            }
        },[true,10]);
    });


}]);
