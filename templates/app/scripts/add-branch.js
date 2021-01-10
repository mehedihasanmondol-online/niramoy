// Add branch
app.register.controller("add_branch",['$scope','$http','$rootScope','service','$location','$route','$timeout','$routeParams',function ($scope,$http,$rootScope,service,$location,$route,$timeout,$routeParams) {
    $scope.page_title = "Add new chamber";
    $timeout(function () {
        Models.init_requirement();
        //banner
        let upload_image_size = Models.get_upload_image_size("over_long");

        $(".dropify")
            .attr("data-min-width",upload_image_size.width)
            .attr("data-max-width",upload_image_size.width)
            .attr("data-min-height",upload_image_size.height)
            .attr("data-max-height",upload_image_size.height);

        Models.dropify();
        $(".banner .image-messages .width").text(upload_image_size.width);
        $(".banner .image-messages .height").text(upload_image_size.height);

        //profile picture
        upload_image_size = Models.get_upload_image_size("square");

        $(".profile-dropify")
            .attr("data-min-width",upload_image_size.width)
            .attr("data-max-width",upload_image_size.width)
            .attr("data-min-height",upload_image_size.height)
            .attr("data-max-height",upload_image_size.height);
        Models.dropify({},".profile-dropify");
        $(".profile .image-messages .width").text(upload_image_size.width);
        $(".profile .image-messages .height").text(upload_image_size.height);

        let tag_options = {
            class_name: ".country-tag-chooser",
            type: "country"
        };
        Models.tag_chooser($http,$scope,function () {

        },tag_options);
        Models.custom_selectize(".incharge-person-selectize",{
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
    $scope.submit = function () {
        let other_data = {
            form_name:".add-branch",
        };
        Models.request_sender($http,'post',"add_branch",function (data) {
            if (data.status){
                let url = "/branches";
                Models.add_action(data,$location,url);
                Models.insert_branch_data_by_response_in_offline(data,$rootScope);
            }

        },[],other_data)
    };


}]);
