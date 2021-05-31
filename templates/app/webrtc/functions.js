let webSocket;
let username;
function socketInitiate(user_id,onOpen=function () {}) {
    username = user_id;
    if (webSocket){
        onOpen();
    }
    else{
        webSocket = new WebSocket("wss://localhost:3000");
        let username = "a";
        webSocket.onmessage = (event) => {
            handleSignallingData(JSON.parse(event.data))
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
            console.log('answare');
            break
        case "candidate":
            peerConn.addIceCandidate(data.candidate)
            break
        case "offer":
            peerConn.setRemoteDescription(data.offer)
            createAndSendAnswer()
            break
    }
}

function sendUsername() {
    sendData({
        type: "store_user",

    })
}

function sendData(data) {
    data.username = username;
    webSocket.send(JSON.stringify(data))
}


let localStream
let peerConn
function start(type="meeting") {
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
                    "urls": [
                    "stun:stun.l.google.com:19302",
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
            console.log('strem comming');
        }

        if (type === "meeting"){
            peerConn.onicecandidate = ((e) => {
                if (e.candidate == null)
                    return
                sendData({
                    type: "store_candidate",
                    candidate: e.candidate
                })
            })

            createAndSendOffer()
        }
        else{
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
        }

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


let isAudio = true
function muteAudio() {
    isAudio = !isAudio
    localStream.getAudioTracks()[0].enabled = isAudio
}

let isVideo = true
function muteVideo() {
    isVideo = !isVideo
    localStream.getVideoTracks()[0].enabled = isVideo
}
function callEnd(){
    $(".call-message").text("Call ended.");
}