import { useState, useEffect, useRef } from "react";
import "./App.css";

export default function App() {
  const [page, setPage] = useState("login");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [verified, setVerified] = useState(false);
  const [location, setLocation] = useState("");
  const [alertSent, setAlertSent] = useState(false);
  const [showTips, setShowTips] = useState(false);
  const [recording, setRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [downloadURL, setDownloadURL] = useState("");
  const [allRecordings, setAllRecordings] = useState([]);
  const [showRecordings, setShowRecordings] = useState(true);
  const [report, setReport] = useState({ incident: "", details: "" });
  const [showProfileForm, setShowProfileForm] = useState(false);
  const [showContactForm, setShowContactForm] = useState(false);
  const [newContact, setNewContact] = useState({ name: "", phone: "" });
  const [contactList, setContactList] = useState([]);

  const audioRef = useRef(null);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation(`Lat: ${pos.coords.latitude.toFixed(4)}, Lng: ${pos.coords.longitude.toFixed(4)}`);
      },
      () => {
        setLocation("Location access denied");
      }
    );
  }, []);

  const handleSignup = () => {
    if (email && name) {
      alert("Verification code sent to email");
      setVerified(true);
    }
  };

  const handlePanic = () => {
    setAlertSent(true);
    setTimeout(() => setAlertSent(false), 3000);
  };

  const handleSiren = () => {
    if (audioRef.current) {
      audioRef.current.play();
    }
  };

  const handleStartRecording = async () => {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const recorder = new MediaRecorder(stream);
  let chunks = [];

  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) {
      chunks.push(e.data);
    }
  };

  recorder.onstop = () => {
  const blob = new Blob(chunks, { type: "audio/webm" });
  const url = URL.createObjectURL(blob);
  setDownloadURL(url);
  setRecordedChunks(chunks);

  // Store in list of recordings
  const recordingEntry = {
    id: Date.now(),
    url: url,
    name: `Recording-${allRecordings.length + 1}`
  };
  setAllRecordings((prev) => [...prev, recordingEntry]);
};

  recorder.start();
  setMediaRecorder(recorder);
  setRecording(true);
};


  const handleStopRecording = () => {
    if (mediaRecorder) {
      mediaRecorder.stop();
      setRecording(false);
    }
  };


  const handleReportSubmit = (e) => {
    e.preventDefault();
    alert("Report submitted: " + JSON.stringify(report));
    setReport({ incident: "", details: "" });
  };

  if (page === "login") {
    return (
      <div className="container">
        <h1>Women Safety App</h1>
        <input
          type="text"
          placeholder="Enter your name"
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          type="email"
          placeholder="Enter email"
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        {!verified ? (
          <button onClick={handleSignup}>Sign Up</button>
        ) : (
          <button onClick={() => setPage("home")}>Go to Home</button>
        )}
      </div>
    );
  }

  return (
    <div className="container">
      <h1>Welcome, {name}!</h1>
      <p><strong>Location:</strong> {location}</p>

      <button onClick={handlePanic}>🚨 Panic Alert</button>
      {alertSent && <p className="success">Alert sent to contacts!</p>}

      <button onClick={handleSiren}>🔊 Alarm</button>
      <audio ref={audioRef} src="https://www.soundjay.com/transportation/sounds/police-siren-01.mp3" />

      {!recording ? (
        <button onClick={handleStartRecording}>🎙️ Start Recording</button>
      ) : (
        <button onClick={handleStopRecording}>🛑 Stop Recording</button>
      )}

{downloadURL && (
  <div style={{ marginTop: "1rem" }}>
    <p><strong>Last Recording:</strong></p>
    <audio controls src={downloadURL}></audio><br />
    <a href={downloadURL} download="safety-audio.webm">
      ⬇️ Download Recording
    </a>
  </div>
)}
<button onClick={() => setShowRecordings(!showRecordings)}>
  {showRecordings ? "🙈 Hide All Recordings" : "👁️ Show All Recordings"}
</button>

{showRecordings && allRecordings.length > 0 && (
  <div style={{ marginTop: "1rem", textAlign: "left" }}>
    <h3>🎙️ All Recordings</h3>
    <ul>
      {allRecordings.map((rec) => (
        <li key={rec.id} style={{ marginBottom: "10px" }}>
          {rec.name} <br />
          <audio controls src={rec.url}></audio><br />
          <a href={rec.url} download={`${rec.name}.webm`}>
            ⬇️ Download
          </a>
        </li>
      ))}
    </ul>
  </div>
)}
      <button onClick={() => setShowTips(!showTips)}>💡 {showTips ? "Hide" : "Show"} Tips</button>
      {showTips && (
        <ul className="tips">
          <li>Stay in well-lit areas</li>
          <li>Share your location with family</li>
          <li>Use safety apps</li>
          <li>Keep emergency numbers ready</li>
        </ul>
      )}

      <div className="report">
        <h3>📝 Report Incident</h3>
        <form onSubmit={handleReportSubmit}>
          <input
            type="text"
            placeholder="Incident type"
            value={report.incident}
            onChange={(e) => setReport({ ...report, incident: e.target.value })}
            required
          />
          <textarea
            placeholder="Details,place,time,date"
            value={report.details}
            onChange={(e) => setReport({ ...report, details: e.target.value })}
            required
          />
          <button type="submit">Submit Report</button>
        </form>
      </div>

      <div className="extras">
        <h3>👤 Profile & Contacts</h3>
        <p><strong>Name:</strong> {name}</p>
        <p><strong>Email:</strong> {email}</p>

        <button onClick={() => setShowProfileForm(!showProfileForm)}>
          {showProfileForm ? "Cancel" : "Edit Profile"}
        </button>

        {showProfileForm && (
          <div className="form-box">
            <input
              type="text"
              placeholder="Update name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <input
              type="email"
              placeholder="Update email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button onClick={() => setShowProfileForm(false)}>Save</button>
          </div>
        )}

        <hr />

        <button onClick={() => setShowContactForm(!showContactForm)}>
          {showContactForm ? "Cancel" : "Add Contact"}
        </button>

        {showContactForm && (
          <div className="form-box">
            <input
              type="text"
              placeholder="Contact Name"
              value={newContact.name}
              onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
            />
            <input
              type="text"
              placeholder="Phone Number"
              value={newContact.phone}
              onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
            />
            <button
              onClick={() => {
                setContactList([...contactList, newContact]);
                setNewContact({ name: "", phone: "" });
                setShowContactForm(false);
              }}
            >
              Save Contact
            </button>
          </div>
        )}

        <ul>
          {contactList.map((contact, index) => (
            <li key={index}>
              📞 {contact.name} - {contact.phone}
            </li>
          ))}
        </ul>

        <h3>🏥 Nearby Support</h3>
        <ul>
          <li>City Police Station - 1234567890</li>
          <li>City Women Help Centre - 9876543210</li>
          <li>General Hospital - 5556667777</li>
        </ul>
      </div>
    </div>
  );
}
