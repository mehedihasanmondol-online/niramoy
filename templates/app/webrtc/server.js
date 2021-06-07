const Socket = require("websocket").server
const http = require("https")
var fs = require('fs');
let candidate_count = 0;

let https_key = 'ssl_certificates/windows/server.key';
let https_crt = 'ssl_certificates/windows/server.crt';
if (typeof process.env.rtcHttpsKey !== 'undefined'){
    // https_key = '/home/admin/web/schools.care/public_html/templates/app/webrtc/ssl_certificates/linux/ssl.schools.care.key';
    https_key = process.env.rtcHttpsKey;
}
if (typeof process.env.rtcHttpsCRT !== 'undefined'){
    // https_crt = '/home/admin/web/schools.care/public_html/templates/app/webrtc/ssl_certificates/linux/ssl.schools.care.crt';
    https_crt = process.env.rtcHttpsCRT;
}

// https_key = '/home/admin/web/schools.care/public_html/templates/app/webrtc/ssl_certificates/linux/ssl.schools.care.key';
// https_crt = '/home/admin/web/schools.care/public_html/templates/app/webrtc/ssl_certificates/linux/ssl.schools.care.crt';

var ssl_options = {
    key: fs.readFileSync(https_key),
    cert: fs.readFileSync(https_crt),

};

const server = http.createServer(ssl_options, (req, res) => {
    res.writeHead(200);
    res.end('hello world\n');
})

server.listen(3000, () => {
    console.log("Listening on port 3000...")
})

// function originIsAllowed(origin) {
//     // put logic here to detect whether the specified origin is allowed.
//     return true;
// }

const webSocket = new Socket({
    httpServer: server,
    // autoAcceptConnections: true
})

let users = []
let receivers = []
webSocket.on('request', (req) => {
    const connection = req.accept()
    // console.log(req);
    // console.log('request comming....')
    connection.on('message', (message) => {
        const data = JSON.parse(message.utf8Data)

        const user = findUser(data.sender_username)
        // console.log(data);
        let receiver_index,receiver_info;

        switch(data.type) {
            case "store_user":

                const newUser = {
                     conn: connection,
                     sender_username: data.sender_username,
                     receiver_username: data.receiver_username
                }


                receiver_index = index_number(receivers,'username',newUser.receiver_username);
                //if doctor/receiver busy
                receiver_info = {
                    username:newUser.receiver_username,
                    engaged:0,
                    conn:null
                };
                if (receiver_index !== -1 ){
                    receiver_info = receivers[receiver_index];
                }


                if (receiver_info.engaged){
                    sendData({
                        type: "busy",
                        status: 1,
                    }, connection)
                }
                else{
                    sendData({
                        type: "busy",
                        status: 0,
                    }, connection);
                    const user_index = index_number(users,'sender_username',newUser.sender_username);
                    if (user_index === -1){
                        users.push(newUser)
                    }
                    else{
                        users[user_index] = newUser;
                    }

                    if (receiver_info.conn){
                        sendData({
                            type:"incoming_calls",
                            list: [newUser.sender_username]
                        },receiver_info.conn);

                    }

                }
                break
            case "store_offer":

                if (user == null)
                    return
                user.offer = data.offer;
                break
            case "store_receiver":
                receiver_index = index_number(receivers,'username',data.username);
                if (receiver_index === -1){
                    receivers.push({
                        username:data.username,
                        engaged:0,
                        conn:connection
                    })
                }
                else{
                    receivers[receiver_index] = {
                        username:data.username,
                        engaged:0,
                        conn:connection
                    }
                }
                break

            case "store_candidate":

                if (user.candidates == null)
                    user.candidates = []
                
                user.candidates.push(data.candidate)

                break
            case "get_incoming_call":
                let incoming_list = [];
                for (let item of users){
                    if (item.receiver_username === data.username){
                        incoming_list.push(item.sender_username);
                    }
                }

                sendData({
                    type: "incoming_calls",
                    list: incoming_list,
                }, connection)
                break
            case "call_ended":
                receiver_info = null;
                receiver_index = index_number(receivers,'username',user.receiver_username);
                if (receiver_index !== -1){
                    receiver_info = receivers[receiver_index];
                }
                if (receiver_info && receiver_info.conn){
                    sendData({
                        type: "call_ended",
                        from: "receiver",
                    }, receiver_info.conn);
                }
                if (receiver_info){
                    receiver_info.engaged = 0;
                }


                sendData({
                    type: "call_ended",
                    from: "caller",
                }, user.conn);

                break

            case "call_reject":
                receiver_info = null;
                receiver_index = index_number(receivers,'username',user.receiver_username);
                if (receiver_index !== -1){
                    receiver_info = receivers[receiver_index];
                }
                if (receiver_info && receiver_info.conn){
                    sendData({
                        type: "call_reject",
                        from: "receiver",
                    }, receiver_info.conn);
                }
                sendData({
                    type: "call_reject",
                    from: "caller",
                }, user.conn);
                break

            case "send_answer":
                if (user == null) {
                    return
                }

                sendData({
                    type: "answer",
                    answer: data.answer
                }, user.conn)
                receiver_index = index_number(receivers,'username',user.receiver_username);
                if (receiver_index !== -1){
                    receivers[receiver_index].engaged = 1;
                }

                break
            case "send_candidate":
                if (user == null) {
                    return
                }

                sendData({
                    type: "candidate",
                    candidate: data.candidate
                }, user.conn);
                break
            case "join_call":
                if (user == null) {
                    return
                }
                sendData({
                    type: "offer",
                    offer: user.offer,
                }, connection)
                user.receiver_conn = connection;

                // user.candidates.forEach(candidate => {
                //     sendData({
                //         type: "candidate",
                //         candidate: candidate
                //     }, connection)
                // })

                break
        }
    })

    connection.on('close', (reason, description) => {
        users.forEach(user => {
            if (user.conn == connection) {
                users.splice(users.indexOf(user), 1);
                let receiver_index = index_number(receivers,'username',user.receiver_username);
                if (receiver_index !== -1){
                    sendData({
                        type: "call_ended",
                        from: "caller",
                    }, receivers[receiver_index].conn);
                }
                return
            }
        })
    })
})

function sendData(data, conn) {
    conn.send(JSON.stringify(data))
}

function findUser(sender_username) {
    for (let i = 0;i < users.length;i++) {
        if (users[i].sender_username == sender_username)
            return users[i]
    }
}
function index_number(obj,key_name,value){
    return obj.map(function(e) { return e[key_name]; }).indexOf(value);
}