//add customer vendor
app.register.controller("add_customer_vendor",['$scope','$http','$rootScope','service','$location','$route','$timeout','$routeParams',function ($scope,$http,$rootScope,service,$location,$route,$timeout,$routeParams) {
    $scope.sub_domain_generator = false;
    $scope.main_domain = "";
    $scope.user_type = "vendor";
    $scope.registration = false;
    $scope.referrer_field = false;
    $scope.is_main_domain = false;
    $scope.page_title = "Add vendor";
    let page_name = Models.page_name($location);
    $scope.rootScope = $rootScope;
    Models.get_basic_info($http,$rootScope,function () {

        if (page_name === "add-customer"){
            $scope.page_title = "Add customer";
            $scope.user_type = 'customer';
        }
        else if (page_name === "add-company"){
            $scope.page_title = "Add company";
            $scope.user_type = 'customer';
        }

        else if (page_name === "registration"){
            $scope.page_title = "Registration";
            $scope.user_type = 'customer';
            $scope.registration = true;
            $scope.referrer_field = true;
            let referral_token_from_link = $routeParams.referral_token;
            if(referral_token_from_link !== undefined){
                $scope.referrer = referral_token_from_link;
            }
        }
        $scope.is_main_domain = Models.is_main_domain($rootScope);
        $timeout(function () {
            if ($scope.is_main_domain){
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

                            }
                        });
                    },
                });
            }
        });

        if (Models.is_main_domain($rootScope)){

        }
        else{
            if (page_name === "registration"){
                $location.path("/404");
            }
        }

        let vendor_other = {
            data:{}
        };

        if (Models.connection){
            Models.request_sender($http,"get","customer_vendor_enrol_basic_info",function (data) {
                if (data.status){
                    let member_id = data.member_id;
                    $scope.member_id = member_id;
                    $scope.estimate_access_menus = data.access_menus;
                    $scope.permission_parts = data.permission_parts;
                    $timeout(function () {
                        Models.init_requirement();
                        altair_uikit.reinitialize_grid_margin();
                    });

                }

            },["'"+$scope.user_type+"'"],vendor_other);
        }


        /// let's work here for add information
        $timeout(function () {
            Models.init_requirement();
            Models.dropify({
                messages: {
                    'default': 'Upload',
                    'replace': '',
                    'remove':  'x',
                    'error':   'Ooops'
                }
            },".profile-dropify");
            Models.dropify({});

            let options = {
                type:"courier_area",
            };
            Models.tag_chooser($http,$scope,function (element) {

            },options);

            options = {
                type:"ware_house_type",
                class_name:".ware-house-type",
            };
            Models.tag_chooser($http,$scope,function (element) {

            },options);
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
            })


        });
        if ($scope.sub_domain_generator){
            $("#page_content").on("change keyup blur input","[name='company_name']",function () {
                let this_value = $(this).val();
                this_value = this_value.toLowerCase();
                this_value = this_value.replace(/[^\w\s-]+/gi, '');
                this_value = this_value.replace(/[\s]+/gi,"-");
                let sub_domain_field = $("#sub_domain");
                sub_domain_field.val(this_value).keyup();
                altair_md.update_input(sub_domain_field);
            });
            $("#page_content").on("change keyup blur input","#sub_domain",function () {
                let value = $(this).val();
                Models.domain_validation(value);
            });
            $scope.domain_check = function (callback=function () {}) {
                let value = $("#sub_domain").val();
                let status = Models.domain_validation(value);
                if (status){
                    Models.sub_domain_exist($http,value,function (status) {
                        if (status){
                            callback(false);
                        }
                        else{
                            callback(true);
                        }
                    })
                }
                else{
                    callback(false);
                }
            }
        }

    });

    $scope.submit = function () {
        let other_data = {
            form_name:".add-vendor",
            data:{
                member_id:$scope.member_id
            }
        };
        Models.request_sender($http,'post',"add_customer_vendor",function (data) {
            // console.log(data);
            if (data.status){
                let url = "/"+$scope.user_type+"/"+data.member_id;
                Models.add_action(data,$location,url);
                Models.insert_customer_data_by_response_in_offline(data,$rootScope);
            }

        },["'"+$scope.user_type+"'"],other_data,$scope)

    };


}]);
