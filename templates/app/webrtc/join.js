let webSocket;
let join_username;
let meeting_username;
let socket_url = "wss://localhost:3000";
function socketInitiate(join_id,meeting_id,onOpen=function () {},onMessage=function () {}) {
    meeting_username = meeting_id;
    join_username = join_id;
    if (compress){
        socket_url = "wss://schools.care:3000";
    }
    webSocket = new WebSocket(socket_url);
    // webSocket = new WebSocket("wss://schools.care:3000");
    webSocket.onmessage = (event) => {
        handleSignallingData(JSON.parse(event.data))
        onMessage(event);
    }
    webSocket.onopen = function () {
        onOpen(webSocket);
    }

}

function sendUsername() {
    sendData({
        type: "store_user"
    })
}


function handleSignallingData(data) {

    switch (data.type) {
        case "offer":
            peerConn.setRemoteDescription(data.offer)
            createAndSendAnswer();
            break
        case "candidate":
            peerConn.addIceCandidate(data.candidate)
            break
        case "call_ended":
            switchOffVideoAudio();
            connectionOff();
            break
        case "call_reject":
            switchOffVideoAudio();
            connectionOff();
            break
    }
}

function createAndSendAnswer (call_back=function () {}) {
    peerConn.createAnswer((answer) => {
        console.log('create answare');
        console.log(answer);
        peerConn.setLocalDescription(answer)
        sendData({
            type: "send_answer",
            answer: answer
        })
        call_back();
        // console.log('create answere')
    }, error => {
        console.log(error)
    })
}

function sendData(data) {
    data.meeting_username = meeting_username
    data.join_username = join_username
    webSocket.send(JSON.stringify(data))
}


let localStream
let peerConn

function startCall() {
    document.getElementById("video-call-div")
    // .style.display = "inline"
    // navigator.getUserMedia = ( navigator.getUserMedia ||
    //     navigator.webkitGetUserMedia ||
    //     navigator.mediaDevices.getUserMedia ||
    //     navigator.mozGetUserMedia ||
    //     navigator.msGetUserMedia);

    navigator.mediaDevices.getUserMedia({
        video: {
            frameRate: 24,
            width: {
                min: 480, ideal: 720, max: 1280
            },
            aspectRatio: 1.33333
        },
        audio: true
    }).then((stream) => {
        localStream = stream
        document.getElementById("local-video").srcObject = localStream

        let configuration = {
            iceServers: [
                {
                    urls: 'turn:192.158.29.39:3478?transport=udp',
                    credential: 'JZEOEt2V3Qb0y27GRntt2u2PAYA=',
                    username: '28224511:1379330808'
                },
                {
                    urls: 'turn:192.158.29.39:3478?transport=tcp',
                    credential: 'JZEOEt2V3Qb0y27GRntt2u2PAYA=',
                    username: '28224511:1379330808'
                },
                {
                    urls: [
                        "stun:stun1.l.google.com:19302",
                        "stun:stun2.l.google.com:19302"
                    ]
                }
            ]
        }

        peerConn = new RTCPeerConnection(configuration)
        localStream.getTracks().forEach(track => peerConn.addTrack(track, localStream));

        // peerConn.addStream(localStream)

        peerConn.ontrack = ({ streams: [stream] }) => {
            document.getElementById("remote-video")
                .srcObject = stream;

            // console.log('stream added')
            // console.log(e);
            // document.getElementById("remote-video").play();
            // document.getElementById("remote-video")
            //     .autoplay = true;
            // document.getElementById("remote-video")
            //     .playsInline = true;
            // document.getElementById("remote-video")
            //     .muted = true;


        }

        peerConn.onicecandidate = ((e) => {
            if (e.candidate == null)
                return

            sendData({
                type: "send_candidate",
                candidate: e.candidate
            })
            // console.log('candidate send')
        })

        sendData({
            type: "join_request"
        })


    }).catch((error) => {
        console.log(error)
    })


}

let isAudio = true
function muteAudio(element) {
    isAudio = !isAudio
    localStream.getAudioTracks()[0].enabled = isAudio
    if (isAudio){
        element.classList.remove("active");
    }
    else{
        element.classList.add("active");
    }
}

let isVideo = true
function muteVideo(element) {
    isVideo = !isVideo
    localStream.getVideoTracks()[0].enabled = isVideo
    if (isVideo){
        element.classList.remove("active");
    }
    else{
        element.classList.add("active");
    }
}


function switchOffVideoAudio() {
    document.getElementById("remote-video")
        .srcObject = null;
    document.getElementById("local-video")
        .srcObject = null;

    if (typeof localStream !== 'undefined'){
        localStream.getVideoTracks()[0].stop();
        localStream.getAudioTracks()[0].stop();

    }
}


function callEnd() {
    sendData({
        type: "call_ended",
        from: "join",

    })
}
function callReject() {
    sendData({
        type: "call_reject",
        from: "join",
    })
}

function connectionOff() {
    if (typeof peerConn !== 'undefined'){
        peerConn.close();
    }
    if (typeof webSocket !== 'undefined'){
        webSocket.close();
    }
}

function peerConnectionOff() {
    if (typeof peerConn !== 'undefined'){
        peerConn.close();
    }
}
