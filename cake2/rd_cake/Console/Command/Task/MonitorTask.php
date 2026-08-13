<?php

class MonitorTask extends Shell {
    public $uses = array('Na');

    public function execute() {
        $this->_show_header();
        $this->_do_ping_tests();
        $this->_do_heartbeat_tests();   
    }


    public function ping(){
        $this->_show_header();
        $this->_do_ping_tests();
    }

    public function heartbeat(){
        $this->_show_header();
        $this->_do_heartbeat_tests();
    }

    private function _show_header(){
        $this->out('<comment>==============================</comment>');
        $this->out('<comment>----------Monitor Tests-------</comment>');
        $this->out('<comment>----------RADIUSdesk 2013-----</comment>');
        $this->out('<comment>______________________________</comment>');
    }

    private function _do_ping_tests(){
        //Get a list of all the ping test ones.
        $this->out('<info>Monitor::Ping::Starting</info>');
        $this->Na->contain('NaState');
        $q_r = $this->Na->find('all',array('conditions' => array('Na.monitor' => 'ping')));
       // print_r($q_r);

        //Pass 1 - determine which NAS have an outstanding interval (same logic as before)
        $due = array();
        foreach($q_r as $i){
            $id             = $i['Na']['id'];
            $ip             = $i['Na']['nasname'];
            $last_contact   = $i['Na']['last_contact'];
            $lc_seconds     = strtotime($last_contact);
            $ping_interval  = $i['Na']['ping_interval'];

            if($last_contact == null){ //First time
                $due[$id] = $ip;
            }else{ //Follow ups....
                $time_now = time();
                if($time_now > ($lc_seconds+$ping_interval)){
                    $due[$id] = $ip;
                }else{
                    $this->out("<warning>Monitor::Ping::Interval not expired -> $ip</warning>");
                }
            }
        }

        //Pass 2 - ping all due NAS in parallel (fping) with a sequential fallback
        $results = $this->_batch_ping($due);

        //Pass 3 - apply the results with the same state/last_contact behaviour as before
        foreach($q_r as $i){
            $id             = $i['Na']['id'];
            $ip             = $i['Na']['nasname'];
            if(!isset($due[$id])){
                continue;
            }
            $last_state = 0;
            if(!empty($i['NaState'])){
                $last_state = $i['NaState'][0]['state'];
            }
            $state = (!empty($results[$ip])) ? '1' : '0';

            if($i['Na']['last_contact'] == null){ //First time
                $this->out('<info>Monitor::Ping::Empty record add one</info>');
                $this->_save_device_state($id,$ip,$last_state,$state);
                //Add a timestamp....
                $this->Na->id = $id;
                $this->Na->saveField('last_contact', date('Y-m-d H:i:s'));
            }else{ //Follow ups....
                $this->out("<warning>Monitor::Ping::Doing a follow-up test for $ip</warning>");
                $this->_save_device_state($id,$ip,$last_state,$state);
                //Add a timestamp....
                $this->Na->id = $id;
                $this->Na->saveField('last_contact', date('Y-m-d H:i:s'));
            }
        }
    }

    private function _do_heartbeat_tests(){
        $this->out('<info>Monitor::Heartbeat::Starting</info>');
        $this->Na->contain('NaState');
        $q_r = $this->Na->find('all',array('conditions' => array('Na.monitor' => 'heartbeat')));
       // print_r($q_r);
        foreach($q_r as $i){
            $id             = $i['Na']['id'];
            $ip             = $i['Na']['nasname'];
            $last_contact   = $i['Na']['last_contact'];
            $lc_seconds     = strtotime($last_contact);
            $dead_after     = $i['Na']['heartbeat_dead_after'];

            if($last_contact == null){ //First time
                $state = 0;
            }else{ //Follow ups....
                $time_now = time();
                if($time_now > ($lc_seconds+$dead_after)){
                    $this->out("<warning>Monitor::Heartbeat::Marking $ip as dead</warning>");
                    $state = 0;
                }else{
                    $this->out("<warning>Monitor::Heartbeat::$ip still alive</warning>");
                    $state = 1;
                }
     
                $last_state = 0;
                if(!empty($i['NaState'])){
                    $last_state = $i['NaState'][0]['state'];
                }

                if($last_state != $state){
                    $d['NaState']['id']        = '';
                    $d['NaState']['na_id']     = $id;
                    $d['NaState']['state']     = $state;
                    $this->Na->NaState->save($d);
                } 
            }  
        }
    }

    private function _batch_ping($due){
        $results = array();
        if(empty($due)){
            return $results;
        }

        $use_fping = (trim((string)shell_exec('which fping 2>/dev/null')) !== '');

        if($use_fping){
            //Ping all due NAS in parallel - one round, ~1 second per timeout window
            $list = TMP . 'fping_targets.txt';
            if(file_put_contents($list, implode("\n", array_values($due)) . "\n") !== false){
                $feedback = array();
                exec("fping -c1 -t 1000 -f $list 2>&1", $feedback);
                @unlink($list);
                foreach($feedback as $line){
                    //eg: "ip : xmt/rcv/%loss = 1/1/0%"
                    if(preg_match('/^(\S+)\s*:\s*xmt\/rcv\/%loss\s*=\s*\d+\/(\d+)\//', $line, $m)){
                        $results[$m[1]] = ($m[2] > 0);
                    }
                }
            }else{
                $use_fping = false;
            }
        }

        if(!$use_fping){
            //Fallback - sequential ping per host
            foreach($due as $ip){
                $feedback = array();
                exec("ping -c 1 -q $ip", $feedback);
                $results[$ip] = false;
                foreach($feedback as $line){
                    if(preg_match('/1 packets transmitted/',$line)){
                        $pieces = explode(', ',$line);
                        $p      = explode(' ',$pieces[1]);
                        if(isset($p[0]) && $p[0] > 0){
                            $results[$ip] = true;
                        }
                    }
                }
            }
        }

        return $results;
    }

    private function _save_device_state($id, $nasname, $last_state, $state){
        $this->out("<info>Monitor::Ping::Testing $nasname $last_state $id</info>");

        //Add an entry to the state table
        if($last_state != $state){
            $d['NaState']['id']        = '';
            $d['NaState']['na_id']     = $id;
            $d['NaState']['state']     = $state;
            $this->Na->NaState->save($d);
        }
    }
}

?>
