// customer vendor edit
app.register.controller("edit_customer_vendor",['$scope','$http','$rootScope','service','$location','$route','$timeout','$routeParams',function ($scope,$http,$rootScope,service,$location,$route,$timeout,$routeParams) {
    let page_name = Models.page_name($location);
    $scope.is_main_domain = false;
    $scope.page_title = Models.readable_text(page_name);
    $scope.business_category_switch = 0;
    if (page_name === "edit-company"){
        $scope.business_category_switch = 1;
    }
    $scope.rootScope = $rootScope;
    Models.get_basic_info($http,$rootScope,function () {
        let user_id = $routeParams.user_id;
        $scope.is_main_domain = Models.is_main_domain($rootScope);
        Models.request_sender($http,"get","customer_vendor_info",function (data) {
            $scope.user = data;
            $scope.user_type = Models.id_type_name(data.user_id,$rootScope);
            $scope.name = data.name;
            if (Models.connection){
                $scope.member_id = data.member_id;
            }



            $timeout(function () {
                Models.init_requirement();
                Models.dropify();
                Models.dropify({
                    messages: {
                        'default': 'Upload',
                        'replace': '',
                        'remove': 'x',
                        'error': 'Ooops'
                    }
                }, ".profile-dropify");
                let options = {
                    type:"courier_area",
                    default_value: $scope.user.area
                };
                Models.tag_chooser($http,$scope,function (element) {

                },options);

                options = {
                    type:"ware_house_type",
                    class_name:".ware-house-type",
                    default_value: $scope.user.ware_house_type
                };
                Models.tag_chooser($http,$scope,function (element) {

                },options);


                if ($scope.business_category_switch){
                    // business category
                    Models.custom_selectize(".business_category",{
                        onInitialize:function () {
                            let instance = this;
                            Models.request_sender($http,"get","business_categories",function (business_categories) {
                                if(business_categories.find_data !== undefined){
                                    for (let item of business_categories.find_data){
                                        item.label = item.name;
                                        item.value = item.id;
                                        instance.addOption(item);
                                    }
                                    instance.setValue(data.business_category);

                                }
                            });
                        },
                    });
                    // reinitialize uikit margin
                    altair_uikit.reinitialize_grid_margin();
                }
                Models.custom_selectize(".sales-person-selectize",{
                    onInitialize:function () {
                        let that = this;
                        Models.get_save_admins($rootScope,function (data) {
                            let items = data;
                            for (let item_info of items){
                                item_info.label = item_info.name;
                                item_info.value = item_info.user_id;
                                that.addOption(item_info);
                            }
                            that.setValue($scope.user.sales_person);
                            if (!items.length){

                                Models.request_sender($http,"get","estimate_admins",function (data) {
                                    // console.log(data);
                                    if (data.find_data !== undefined){
                                        let items = data.find_data;

                                        for (let item_info of items){
                                            $rootScope.save_admins.push(item_info);
                                            item_info.label = item_info.name;
                                            item_info.value = item_info.user_id;
                                            that.addOption(item_info);
                                        }
                                        that.setValue($scope.user.sales_person);

                                    }

                                },["''"]);
                            }
                        });
                    },
                    onType:function (value) {
                        let that = this;
                        if (!that.currentResults.total){
                            Models.request_sender($http,"get","estimate_admins",function (data) {
                                // console.log(data);
                                if (data.find_data !== undefined){
                                    let items = data.find_data;

                                    for (let item_info of items){
                                        $rootScope.save_admins.push(item_info);
                                        item_info.label = item_info.name;
                                        item_info.value = item_info.item_id;
                                        that.addOption(item_info);
                                    }
                                    that.refreshOptions();
                                    that.setValue($scope.user.sales_person);

                                }

                            },["'"+value+"'"]);
                        }

                    },
                    render: {
                        option: function(data, escape) {
                            return  '<div class="option">' +
                                '' + escape(data.name) +
                                '<span class="uk-display-block admin-designation uk-text-italic">(' + escape(data.designation) + ')</span>' +
                                '</div>';
                        },
                        item: function(data, escape) {
                            return '<div class="item">' +
                                '' + escape(data.name) +
                                '<span class="uk-display-block admin-designation uk-text-italic">(' + escape(data.designation) + ')</span>' +
                                '</div>';
                        }
                    },
                    onChange:function () {
                        Models.selectize_height_reinitialized(this);
                    }
                });
                setTimeout(function() {
                    // reinitialize uikit margin
                    altair_uikit.reinitialize_grid_margin();
                },290);

            });
        },["'"+user_id+"'"]);
        $scope.submit = function () {
            let others = {
                form_name:".edit-vendor",
                data: {
                    user_id:user_id,
                    before_member_id: $scope.user.member_id,
                    before_image:$scope.user.image,
                    before_nid:$scope.user.nid,
                    before_trade_license:$scope.user.trade_license,
                    before_active: $scope.user.active,
                    edit:1
                }
            };

            if (!Models.connection){
                others.data.member_id = $scope.user.member_id;
            }

            Models.request_sender($http,"update","edit_customer_vendor",function (data) {
                if (data.status){
                    let user_type = Models.id_type_name(user_id,$rootScope);
                    if (page_name === "edit-company"){
                        user_type = "company";
                    }

                    if (data.customer_controller !== undefined){
                        let url = "/customer-info/"+data.member_id;
                        Models.add_action(data,$location,url);
                    }
                    else{
                        let url = "/"+user_type+"/"+data.member_id;
                        Models.add_action(data,$location,url);
                    }

                }
            },[],others,$scope);
        };
    });
}]);
