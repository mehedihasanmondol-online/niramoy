// about page settings
app.register.controller("about_page_settings",['$scope','$http','$rootScope','service','$location','$route','$timeout','$routeParams',function ($scope,$http,$rootScope,service,$location,$route,$timeout,$routeParams) {
    $scope.set_iframe = function(){
        $("#tab_rsc iframe").attr("src",$scope.software.about_page_rsc.video_link);
    };
    $scope.features = [];
    $scope.price_plans = [];
    $scope.price_calculation_data = [];
    $scope.teams = [];
    $scope.other_link = [];
    $scope.about_page_videos = [];
    $scope.edit_content = {};
    $scope.edit_switch = 0;

    Models.get_basic_info($http,$rootScope,function () {
        Models.request_sender($http,"get","about_page_data",function (data) {
            // console.log(data);
            $scope.software = data.software_info;
            $scope.teams = data.teams;
            $scope.features = data.features;
            $scope.other_link = data.other_link;
            $scope.menu = data.menu;
            $scope.about_page_videos = data.about_page_videos;
            $scope.price_calculation_data = data.price_calculation_data;
            // $scope.about_page_banner = data.about_page_banner;
            $timeout(function () {
                Models.init_requirement();

                let upload_image_size = Models.get_upload_image_size("banner");

                $(".about-page-banner-image")
                    .attr("data-min-width",upload_image_size.width)
                    .attr("data-max-width",upload_image_size.width)
                    .attr("data-min-height",upload_image_size.height)
                    .attr("data-max-height",upload_image_size.height);

                $(".about-page-banner-message .width").text(upload_image_size.width);
                $(".about-page-banner-message .height").text(upload_image_size.height);


            });

        });
    });

    let feature_condition = false;
    let teams_condition = false;
    let banner_bg_condition = false;
    let other_link_condition = false;
    let about_page_videos_condition = false;
    let price_plan_condition = false;

    $scope.about_page_banner_submit = function () {
        let other_data = {
            form_name:".about-page-banner-form",
            data:{
                before_image:$scope.software.about_page_banner.image,
            }
        };
        Models.request_sender($http,'update',"update_about_page_banner",function (data) {
            if (data.status){
                $scope.software.about_page_banner = data.data;
                Models.notify("Update done");
            }
            else{
                Models.notify("Update failed");
            }

        },[],other_data)
    };

    $scope.about_page_banner_edit = function () {
        $scope.edit_switch = 1;
        $(".about-page-banner-form [name='image']").attr("data-default-file",$scope.software.about_page_banner.image);
        let dropify_input = $(".about-page-banner-form .image");
        let main_input = dropify_input.find("input[name='image']");
        $(".about-page-banner-form").find("[name='text']").val($scope.software.about_page_banner.text);
        $(".about-page-banner-form").find("[name='link']").val($scope.software.about_page_banner.link);
        dropify_input.empty();
        dropify_input.html(main_input);
        $timeout(function () {
            Models.init_requirement();
            Models.dropify({},".about-page-banner-image");
        });
    };

    //text_section_1
    $scope.text_section_1_submit = function () {
        let other_data = {
            form_name:".text_section_1",
            data:{

            }
        };
        Models.request_sender($http,'update',"update_about_page_text_section_1",function (data) {
            if (data.status){
                $scope.software.about_page_text_section_1 = data.data;
                Models.notify("Update done");
            }
            else{
                Models.notify("Update failed");
            }

        },[],other_data)
    };

    $scope.text_section_1_edit = function () {
        $scope.edit_switch = 1;

        $(".text_section_1").find("[name='heading']").val($scope.software.about_page_text_section_1.heading);
        $(".text_section_1").find("[name='message']").val($scope.software.about_page_text_section_1.message);

        $timeout(function () {
            Models.init_requirement();
        });
    };
    //text_section_2
    $scope.text_section_2_submit = function () {
        let other_data = {
            form_name:".text_section_2",
            data:{

            }
        };
        Models.request_sender($http,'update',"update_about_page_text_section_2",function (data) {
            if (data.status){
                $scope.software.about_page_text_section_2 = data.data;
                Models.notify("Update done");
            }
            else{
                Models.notify("Update failed");
            }

        },[],other_data)
    };

    $scope.text_section_2_edit = function () {
        $scope.edit_switch = 1;

        $(".text_section_2").find("[name='heading']").val($scope.software.about_page_text_section_2.heading);
        $(".text_section_2").find("[name='message']").val($scope.software.about_page_text_section_2.message);

        $timeout(function () {
            Models.init_requirement();
        });
    };


    // social
    $scope.socials_submit = function () {
        let other_data = {
            form_name:".socials-form",
        };
        Models.request_sender($http,'update',"update_about_socials",function (data) {
            if (data.status){
                $scope.software.about_page_socials = data.data;
                Models.notify("Update done");
            }
            else{
                Models.notify("Update failed");
            }

        },[],other_data)
    };
    $scope.socials_edit = function () {
        $scope.edit_switch = 1;
        $(".socials-form [name='facebook']").val($scope.software.about_page_socials.facebook);
        $(".socials-form [name='whatsapp']").val($scope.software.about_page_socials.whatsapp);
        $(".socials-form [name='youtube']").val($scope.software.about_page_socials.youtube);

        $timeout(function () {
            Models.init_requirement();
            Models.dropify();
        });
    };
    
    // about_page_contact
    $scope.about_page_contact_submit = function () {
        let other_data = {
            form_name:".about_page_contact",
        };
        Models.request_sender($http,'update',"update_about_page_contact",function (data) {
            if (data.status){
                $scope.software.about_page_contact = data.data;
                Models.notify("Update done");
            }
            else{
                Models.notify("Update failed");
            }

        },[],other_data)
    };
    $scope.about_page_contact_edit = function () {
        $scope.edit_switch = 1;
        $(".about_page_contact [name='address']").val($scope.software.about_page_contact.address);
        $(".about_page_contact [name='phone']").val($scope.software.about_page_contact.phone);
        $(".about_page_contact [name='email']").val($scope.software.about_page_contact.email);
        $(".about_page_contact [name='map']").val($scope.software.about_page_contact.map);

        $timeout(function () {
            Models.init_requirement();
            Models.dropify();
        });
    };

    // Copyright section
    $scope.about_page_copyright_section_submit = function () {
        let other_data = {
            form_name:".about_page_copyright_section",
        };
        Models.request_sender($http,'update',"update_about_page_copyright_section",function (data) {
            if (data.status){
                $scope.software.about_page_copyright_section = data.data;
                Models.notify("Update done");
            }
            else{
                Models.notify("Update failed");
            }

        },[],other_data)
    };
    $scope.about_page_copyright_section_edit = function () {
        $scope.edit_switch = 1;
        $(".about_page_copyright_section [name='copyright_text']").val($scope.software.about_page_copyright_section.copyright_text);
        $(".about_page_copyright_section [name='terms_and_condition_link']").val($scope.software.about_page_copyright_section.terms_and_condition_link);
        $(".about_page_copyright_section [name='privacy_policy_link']").val($scope.software.about_page_copyright_section.privacy_policy_link);
        $(".about_page_copyright_section [name='helpline_link']").val($scope.software.about_page_copyright_section.helpline_link);

        $timeout(function () {
            Models.init_requirement();
            Models.dropify();
        });
    };


    // other_link
    $scope.new_other_link_submit = function () {
        let other_data = {
            form_name:".other_link-add-form",
        };
        Models.request_sender($http,'post',"add_other_link",function (data) {
            if (data.status){
                $scope.other_link.push(data.data);
                Models.notify("New other link added");
                $("[type='reset']").click();
            }


        },[],other_data)
    };
    $scope.other_link_delete = function ($event) {
        let id = $($event.target).closest(".other_link-item" +
            "").attr("data-image-id");
        Models.confirm(function () {
            Models.request_sender($http,"other","deleter",function (response) {
                if (response.status){
                    let index = Models.index_number($scope.other_link,"id",id);
                    if (index !== -1){
                        $scope.other_link.splice(index,1);
                    }

                    $timeout(function () {
                        $(window).resize();
                    });

                }
            },["'other_link'","'"+id+"'"]);
        })

    };
    $scope.other_link_edit_show = function(){
        $("#other_link_taber .edit").removeClass("uk-disabled").click();
        $scope.edit_switch = 1;
        $(".other_link-edit-form [name='name']").val($scope.edit_content.name);
        $(".other_link-edit-form [name='link']").val($scope.edit_content.link);
        $timeout(function () {
            Models.init_requirement();
        });


    };
    $scope.other_link_edit_hide = function(){
        $("#other_link_taber .edit").addClass("uk-disabled");
        $scope.edit_switch = 0;
    };
    $scope.other_link_edit = function ($event) {
        let id = $($event.target).closest(".other_link-item").attr("data-image-id");
        let filter_content = Models.filter_in_array($scope.other_link,{id:id});
        if (filter_content){
            $scope.edit_content = filter_content;
        }
        $scope.other_link_edit_show();
    };
    $scope.edit_other_link_submit = function () {
        let other_data = {
            form_name:".other_link-edit-form",
            data:{
                id:$scope.edit_content.id,
                edit:true,
            }
        };
        Models.request_sender($http,'update',"edit_other_link",function (data) {
            if (data.status){
                Models.notify("other_link updated");
                let index = Models.index_number($scope.other_link,"id",data.id);
                if (index !== -1){
                    $scope.other_link[index]['name'] = data.data.name;
                    $scope.other_link[index]['link'] = data.data.link;
                }
                else{
                    Models.notify("other link info not exist in list");
                }
            }


        },[],other_data)
    };
    $scope.other_link_edit_cancel = function(){
        $scope.other_link_edit_hide();
        $("#other_link_taber .view").click();

    };


    // Menu link
    $scope.new_menu_submit = function () {
        let other_data = {
            form_name:".menu-add-form",
        };
        Models.request_sender($http,'post',"add_menu",function (data) {
            if (data.status){
                $scope.menu.push(data.data);
                Models.notify("New other link added");
                $("[type='reset']").click();
            }


        },[],other_data)
    };
    $scope.menu_delete = function ($event) {
        let id = $($event.target).closest(".menu-item" +
            "").attr("data-image-id");
        Models.confirm(function () {
            Models.request_sender($http,"other","deleter",function (response) {
                if (response.status){
                    let index = Models.index_number($scope.menu,"id",id);
                    if (index !== -1){
                        $scope.menu.splice(index,1);
                    }

                    $timeout(function () {
                        $(window).resize();
                    });

                }
            },["'menu'","'"+id+"'"]);
        })

    };
    $scope.menu_edit_show = function(){
        $("#menu_taber .edit").removeClass("uk-disabled").click();
        $scope.edit_switch = 1;
        $(".menu-edit-form [name='name']").val($scope.edit_content.name);
        $(".menu-edit-form [name='link']").val($scope.edit_content.link);
        $timeout(function () {
            Models.init_requirement();
        });


    };
    $scope.menu_edit_hide = function(){
        $("#menu_taber .edit").addClass("uk-disabled");
        $scope.edit_switch = 0;
    };
    $scope.menu_edit = function ($event) {
        let id = $($event.target).closest(".menu-item").attr("data-image-id");
        let filter_content = Models.filter_in_array($scope.menu,{id:id});
        if (filter_content){
            $scope.edit_content = filter_content;
        }
        $scope.menu_edit_show();
    };
    $scope.edit_menu_submit = function () {
        let other_data = {
            form_name:".menu-edit-form",
            data:{
                id:$scope.edit_content.id,
                edit:true,
            }
        };
        Models.request_sender($http,'update',"edit_menu",function (data) {
            if (data.status){
                Models.notify("menu updated");
                let index = Models.index_number($scope.menu,"id",data.id);
                if (index !== -1){
                    $scope.menu[index]['name'] = data.data.name;
                    $scope.menu[index]['link'] = data.data.link;
                }
                else{
                    Models.notify("other link info not exist in list");
                }
            }


        },[],other_data)
    };
    $scope.menu_edit_cancel = function(){
        $scope.menu_edit_hide();
        $("#menu_taber .view").click();

    };



    
    $("#tabs_1").on("change.uk.tab",function (event,active) {
        let tab_name = active.find("a").text();
            if (tab_name.toLowerCase() === 'banner'){


            }


    });


}]);
