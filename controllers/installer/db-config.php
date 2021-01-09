<?php
    global $db_host,$db_name,$db_user_name,$db_password;
	$db_host = "localhost";
	$db_name = "heeshab";
	$db_user_name = "root";
	$db_password = "";

	class db{
	    protected $db_host = "localhost";
	    protected $db_name = "admin_vendor_base_ecommerce";
	    protected $db_user_name = "admin_ven_ecom";
	    protected $db_password = "0cMHsT6ZmS";
    }

    class online_test_db{
	    public $db_host = "localhost";
	    public $db_name = "admin_vendor_base_ecommerce";
	    public $db_user_name = "admin_ven_ecom";
	    public $db_password = "0cMHsT6ZmS";
    }


    class local_db{
	    public $db_host = "localhost";
//	    public $db_name = "local_online_royal";
	    public $db_name = "vendor_base_ecommerce";
	    public $db_user_name = "root";
	    public $db_password = "";
    }
    class latest_db_for_schema_update{
	    public $db_host = "localhost";
	    public $db_name = "admin_vendor_base_ecommerce_schema_updater";
	    public $db_user_name = "admin_ven_ecom_u";
	    public $db_password = "gvBchi4Xlu";
    }

    class format_db{
        public $db_host = "localhost";
        public $db_name = "admin_digitcare_format_helper";
        public $db_user_name = "admin_d_fmt_uper";
        public $db_password = "D9x3Ox99HL";
    }
    class local_format_db{
        public $db_host = "localhost";
        public $db_name = "heeshab_customer_format";
        public $db_user_name = "root";
        public $db_password = "";
    }

?>