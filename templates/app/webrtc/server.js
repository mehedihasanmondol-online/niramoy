const Socket = require("websocket").server
const http = require("https")
const fs = require('fs');
let candidate_count = 0;

let https_key = 'ssl_certificates/windows/server.key';
let https_crt = 'ssl_certificates/windows/server.crt';
let dataRecordServer = 'http://niramoy-localhost.com/';
if (typeof process.env.rtcHttpsKey !== 'undefined'){
    https_key = process.env.rtcHttpsKey;
}
if (typeof process.env.rtcHttpsCRT !== 'undefined'){
    https_crt = process.env.rtcHttpsCRT;
}
if (typeof process.env.dataRecordServer !== 'undefined'){
    dataRecordServer = process.env.dataRecordServer;
}

const ssl_options = {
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
const agent = new http.Agent({
    rejectUnauthorized: false
});

const webSocket = new Socket({
    httpServer: server,
    // autoAcceptConnections: true
})

let users = []
let joiners = []
let join_index,join_info;
webSocket.on('request', (req) => {
    const connection = req.accept()
    // console.log(req);
    // console.log('request comming....')
    connection.on('message', (message) => {
        const data = JSON.parse(message.utf8Data)

        const user = findUser(data.meeting_username)

        switch(data.type) {
            case "store_user":

                const newUser = {
                    conn: connection,
                    meeting_username: data.meeting_username,
                    meeting_branch_id: data.meeting_branch_id,
                    receiver_info:null,
                    busy:false,
                    candidates:[]
                }
                const user_index = index_number(users,'meeting_username',newUser.meeting_username);
                if (user_index === -1){
                    users.push(newUser)
                }
                else{
                    users[user_index] = newUser;
                }

                sendData({
                    type: "user_registered",
                    status: true,
                }, connection);

                break
            case "store_offer":

                if (user == null)
                    return
                user.offer = data.offer;
                break

            case "store_candidate":
                if (user.candidates == null)
                    user.candidates = []
                
                user.candidates.push(data.candidate)

                break

            case "call_ended":
                if (!user) {
                    return ;
                }
                join_info = null;
                if (user.receiver_info){
                    join_index = index_number(joiners,'username',user.receiver_info.username);
                    if (join_index !== -1){
                        join_info = joiners[join_index];
                    }
                }

                if (join_info && join_info.conn){
                    sendData({
                        type: "call_ended",
                        from: data.from,
                    }, join_info.conn);
                }
                sendData({
                    type: "call_ended",
                    from: data.from,
                }, user.conn);
                if (join_index !== -1){
                    joiners.splice(join_index,1)
                }
                user.busy = false;
                break

            case "call_reject":
                if (!user) {
                    return ;
                }
                join_info = null;
                if (user.receiver_info){
                    join_index = index_number(joiners,'username',user.receiver_info.username);
                    if (join_index !== -1){
                        join_info = joiners[join_index];
                    }

                }

                
                if (join_info && join_info.conn){
                    sendData({
                        type: "call_reject",
                        from: data.from,
                    }, join_info.conn);
                }
                sendData({
                    type: "call_reject",
                    from: data.from,
                }, user.conn);
                if (join_index !== -1){
                    joiners.splice(join_index,1)
                }
                user.busy = false;

                break

            case "send_answer":
                if (user == null) {
                    return
                }

                sendData({
                    type: "answer",
                    answer: data.answer
                }, user.conn)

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

            case "get_branch":
                if (user == null) {
                    return
                }

                sendData({
                    type: "branch",
                    branch_id: user.meeting_branch_id
                }, connection)

                break

            case "join_request":
                if (user == null) {
                    return
                }

                if (!user.busy){
                    user.busy = true;

                    sendData({
                        type: "incoming_call",
                        join_id: data.join_username
                    }, user.conn)

                    let new_joiner = {
                        username: data.join_username,
                        conn: connection
                    };

                    join_index = index_number(joiners,'username',data.join_username);
                    if (join_index !== -1){
                        joiners[join_index] = new_joiner;
                    }
                    else{
                        joiners.push(new_joiner);
                    }
                    user.receiver_info = new_joiner;
                }
                else{
                    sendData({
                        type: "busy",
                        status: true
                    }, connection)
                }


                break

            case "request_accept":
                if (user == null) {
                    return
                }

                join_index = index_number(joiners,'username',data.join_username);
                if (join_index !== 1){
                    const receiver_info = joiners[join_index];
                    sendData({
                        type: "offer",
                        offer:user.offer,
                        branch_id:user.meeting_branch_id
                    }, receiver_info.conn)

                    user.candidates.forEach(candidate => {
                        sendData({
                            type: "candidate",
                            candidate: candidate
                        }, receiver_info.conn)
                    })

                }

                break


        }
    })

    connection.on('close', (reason, description) => {
        users.forEach(user => {
            if (user.conn == connection) {
                users.splice(users.indexOf(user), 1);
                let receiver_index = index_number(joiners,'username',user.join_username);
                if (receiver_index !== -1){
                    sendData({
                        type: "call_ended",
                        from: "caller",
                    }, joiners[receiver_index].conn);
                }
                return
            }
        })
    })
})

function sendData(data, conn) {
    conn.send(JSON.stringify(data))
}

function findUser(meeting_username) {
    for (let i = 0;i < users.length;i++) {
        if (users[i].meeting_username == meeting_username)
            return users[i]
    }
}
function index_number(obj,key_name,value){
    return obj.map(function(e) { return e[key_name]; }).indexOf(value);
}

async function postData(url = '', data = {}) {
    // Default options are marked with *
    const response = await fetchApi(url, {
        method: 'POST', // *GET, POST, PUT, DELETE, etc.
        mode: 'cors', // no-cors, *cors, same-origin
        cache: 'no-cache', // *default, no-cache, reload, force-cache, only-if-cached
        credentials: 'same-origin', // include, *same-origin, omit
        headers: {
            'Content-Type': 'application/json'
            // 'Content-Type': 'application/x-www-form-urlencoded',
        },
        httpsAgent: agent,
        redirect: 'follow', // manual, *follow, error
        referrerPolicy: 'no-referrer', // no-referrer, *no-referrer-when-downgrade, origin, origin-when-cross-origin, same-origin, strict-origin, strict-origin-when-cross-origin, unsafe-url
        body: JSON.stringify(data) // body data type must match "Content-Type" header
    });
    return response.json(); // parses JSON response into native JavaScript objects
}