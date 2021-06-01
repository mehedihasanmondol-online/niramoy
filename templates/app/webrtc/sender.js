let webSocket;
let sender_username;
let receiver_username;
function socketInitiate(sender_id,receiver_id,onOpen=function () {},onMessage=function () {}) {
    sender_username = sender_id;
    receiver_username = receiver_id;
    if (webSocket){
        onOpen();
    }
    else{
        // webSocket = new WebSocket("wss://localhost:3000");
        webSocket = new WebSocket("wss://schools.care:3000");
        webSocket.onmessage = (event) => {
            handleSignallingData(JSON.parse(event.data));
            onMessage(event);
        }
        webSocket.onopen = function () {
            onOpen(webSocket);
        }
    }

}

function handleSignallingData(data) {
    switch (data.type) {
        case "answer":
            peerConn.setRemoteDescription(data.answer)
            break
        case "candidate":
            peerConn.addIceCandidate(data.candidate)
            break
        case "call_ended":
            document.getElementById("remote-video")
                .srcObject = null;
            switchOffVideoAudio();
            // connectionOff();

            break
        case "call_reject":
            document.getElementById("remote-video")
                .srcObject = null;
            break

        case "busy":
            if (data.status){
                webSocket.close();
                document.getElementById("remote-video")
                    .srcObject = null;
                switchOffVideoAudio();
                // connectionOff();
            }
            break

    }
}

function sendUsername() {
    sendData({
        type: "store_user"
    })
}

function sendData(data) {
    data.sender_username = sender_username
    data.receiver_username = receiver_username
    webSocket.send(JSON.stringify(data))
}


let localStream
let peerConn
function startCall() {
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
                type: "store_candidate",
                candidate: e.candidate
            })
        })

        createAndSendOffer()
    }, (error) => {
        console.log(error)
    })
}

function createAndSendOffer() {
    peerConn.createOffer((offer) => {
        sendData({
            type: "store_offer",
            offer: offer
        })

        peerConn.setLocalDescription(offer)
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


function callEnd(sender_username) {
    sendData({
        type: "call_ended",
        from: "caller",
    })
}
function callReject(sender_username) {
    sendData({
        type: "call_reject",
        from: "caller",
    })
}
function switchOffVideoAudio() {
    if (localStream !== undefined){
        localStream.getVideoTracks()[0].stop();
        localStream.getAudioTracks()[0].stop();

    }
}

function connectionOff() {
    if (peerConn !== undefined){
        peerConn.close();
    }
    if (webSocket !== undefined){
        webSocket.close();
    }
}
