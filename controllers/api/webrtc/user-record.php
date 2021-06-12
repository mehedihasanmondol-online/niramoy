<?php
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Methods:  POST, GET');
    require_once "../../../define.php";
    require_once(project_root . "controllers/packages/vendor/autoload.php");
    $return_object = array(
        "status" => 0,
        "errors" => array(),
        "messages" => array()
    );

    $return_object['1'] = $_REQUEST;
    $return_object['2'] = $_POST;
    if (isset($_REQUEST['meeting_id'])){
        $meeting_id = $_REQUEST['meeting_id'];
        $user_data = $_REQUEST['user_data'];
        $common = new common();
        $time = $common->custom_time();
        $check_before = $common->retriever("meetings","id","where meeting_id=:meeting_id",array(
            ":meeting_id" => $meeting_id
        ));
        if ($check_before){
            $return_object['errors'][] = 'update';
            $send_data_sql = " data=:data,meeting_id=:meeting_id,time=:time where meeting_id=:meeting_id";
            $send_data = array(
                ":data" => $user_data,
                ":meeting_id" => $meeting_id,
                ":time" => $time,
            );
            try{
                $send = $common->modifier("meetings",$send_data,$send_data);
                if ($send){
                    $return_object['messages'][] = "Update done";
                    $return_object['status'] = 1;
                }
            }catch (Exception $exception){
                $return_object['errors'][] = $exception->getMessage();
            }
        }
        else{
            $return_object['errors'][] = 'send';
            $send_data_columns = "data,meeting_id,time,active";
            $send_data_values = ":data,:meeting_id,:time,:active";
            $send_data = array(
                ":data" => $user_data,
                ":meeting_id" => $meeting_id,
                ":time" => $time,
                ":active" => 1
            );
            try{
                $send = $common->creator("meetings",$send_data_columns,$send_data_values,$send_data);
                if ($send){
                    $return_object['messages'][] = "Save done";
                    $return_object['status'] = 1;
                }
            }catch (Exception $exception){
                $return_object['errors'][] = $exception->getMessage();
            }


        }

    }
    else{
        $return_object['errors'][] = 'data not found';
    }
header('Content-Type: application/json');
    echo json_encode($return_object);
