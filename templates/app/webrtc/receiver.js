let webSocket;
let sender_username;
let receiver_username;
function socketInitiate(onOpen=function () {},onMessage=function () {}) {
    if (webSocket){
        onOpen();
    }
    else{
        webSocket = new WebSocket("wss://localhost:3000");
        // webSocket = new WebSocket("wss://schools.care:3000");
        webSocket.onmessage = (event) => {
            handleSignallingData(JSON.parse(event.data))
            onMessage(event);
        }
        webSocket.onopen = function () {
            onOpen(webSocket);
        }
    }

}

function sendUsername() {

    username = document.getElementById("username-input").value
    sendData({
        type: "store_user"
    })
}


function handleSignallingData(data) {

    switch (data.type) {
        case "offer":
            peerConn.setRemoteDescription(data.offer)
            createAndSendAnswer()
            break
        case "candidate":
            peerConn.addIceCandidate(data.candidate)
            break
        case "call_ended":
            // if (peerConn !== undefined){
            //     // peerConn.close();
            // }
            document.getElementById("remote-video").srcObject = null;
            break

    }
}

function createAndSendAnswer () {
    peerConn.createAnswer((answer) => {
        peerConn.setLocalDescription(answer)
        sendData({
            type: "send_answer",
            answer: answer
        })
    }, error => {
        console.log(error)
    })
}

function sendData(data) {
    data.sender_username = sender_username
    webSocket.send(JSON.stringify(data))
}


let localStream
let peerConn

function receiveCall(user_id) {
    sender_username = user_id;
    document.getElementById("video-call-div")
    // .style.display = "inline"
    navigator.getUserMedia = ( navigator.getUserMedia ||
        navigator.webkitGetUserMedia ||
        navigator.mozGetUserMedia ||
        navigator.msGetUserMedia);

    navigator.getUserMedia({
        video: {
            frameRate: 24,
            width: {
                min: 480, ideal: 720, max: 1280
            },
            aspectRatio: 1.33333
        },
        audio: true
    }, (stream) => {
        localStream = stream
        document.getElementById("local-video").srcObject = localStream

        let configuration = {
            iceServers: [
                {
                    "urls": ["stun:stun.l.google.com:19302", 
                    "stun:stun1.l.google.com:19302", 
                    "stun:stun2.l.google.com:19302"]
                }
            ]
        }

        peerConn = new RTCPeerConnection(configuration)
        peerConn.addStream(localStream)

        peerConn.onaddstream = (e) => {
            document.getElementById("remote-video")
            .srcObject = e.stream
        }

        peerConn.onicecandidate = ((e) => {
            if (e.candidate == null)
                return
            
            sendData({
                type: "send_candidate",
                candidate: e.candidate
            })
        })

        sendData({
            type: "join_call"
        })

    }, (error) => {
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
    if (localStream !== undefined){
        localStream.getVideoTracks()[0].stop();
        localStream.getAudioTracks()[0].stop();
    }
}



function callEnd(username) {
    sender_username = username;
    sendData({
        type: "call_ended",
        from: "receiver",

    })
}
function callReject(username) {
    sender_username = username;
    sendData({
        type: "call_reject",
        from: "receiver",
    })
}
function connectionOff() {
    if (peerConn !== undefined){
        peerConn.close();
    }
    if (webSocket !== undefined){
        webSocket.close();
    }
}
