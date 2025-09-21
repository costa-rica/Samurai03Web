import styles from "../../styles/SamuraiChat.module.css";
import TemplateView from "../common/TemplateView";
import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { updateRequestTableBodyParams } from "../../reducers/user";

export default function SamuraiChat() {
  const userReducer = useSelector((state) => state.user);
  const dispatch = useDispatch();

  // ==== Upload state ====
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [status, setStatus] = useState("");
  // const [contextFileExists, setContextFileExists] = useState(false);
  const [userContextDataFilesArray, setUserContextDataFilesArray] = useState(
    []
  );

  // ==== Chat state ====
  // const dummy_conversation = [
  //   { id: 1, role: "assistant", content: "Salut, je suis Samurai. Ready to chat?" },
  //   { id: 2, role: "user", content: "Hey! Can you read my CSV once I upload it?" },
  //   { id: 3, role: "assistant", content: "Yep. Upload it and I’ll help you explore it." },
  //   { id: 4, role: "user", content: "Cool. What kind of summaries can you do?" },
  //   { id: 5, role: "assistant", content: "Basic stats, column overviews, and quick insights."  },
  // ];
  const [messageHistoryArray, setMessageHistoryArray] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [conversationId, setConversationId] = useState(null);
  // const [messages, setMessages] = useState(dummy_conversation);

  useEffect(() => {
    fetchUserContextDataFiles();
  }, []);

  // const fetchDoesContextFileExist = async () => {
  //   try {
  //     const res = await fetch(
  //       `${process.env.NEXT_PUBLIC_API_BASE_URL}/data/does-context-file-exist`,
  //       {
  //         method: "GET",
  //         headers: {
  //           Authorization: `Bearer ${userReducer.token}`,
  //         },
  //       }
  //     );

  //     if (!res.ok) {
  //       const text = await res.text();
  //       throw new Error(text || `Upload failed with status ${res.status}`);
  //     }

  //     const data = await res.json().catch(() => ({}));
  //     setContextFileExists(data?.exists || false);
  //   } catch (err) {
  //     console.error(err);
  //     setStatus(err.message || "Upload failed.");
  //     alert("Upload failed. Please try again.");
  //   }
  // };

  const fetchUserContextDataFiles = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/data/user-data-files-list`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${userReducer.token}`,
          },
        }
      );

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `Upload failed with status ${res.status}`);
      }

      const data = await res.json().catch(() => ({}));
      // setContextFileExists(data?.exists || false);
      setUserContextDataFilesArray(data?.files || []);
    } catch (err) {
      console.error(err);
      setStatus(err.message || "Upload failed.");
      alert("Upload failed. Please try again.");
    }
  };

  const handleDeleteUserContextDataFile = async (filename) => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/data/user-data/${filename}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${userReducer.token}`,
          },
          body: JSON.stringify({
            fileName: filename,
          }),
        }
      );

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `Upload failed with status ${res.status}`);
      }

      const data = await res.json().catch(() => ({}));
      setStatus(data?.message || "Upload successful.");
      const tempData = userContextDataFilesArray.filter(
        (file) => file !== filename
      );
      setUserContextDataFilesArray(tempData);
    } catch (err) {
      console.error(err);
      setStatus(err.message || "Upload failed.");
      alert("Upload failed. Please try again.");
    }
  };

  // const fetchDeleteContextFile = async () => {
  //   try {
  //     const res = await fetch(
  //       `${process.env.NEXT_PUBLIC_API_BASE_URL}/data/delete-context-file`,
  //       {
  //         method: "DELETE",
  //         headers: {
  //           Authorization: `Bearer ${userReducer.token}`,
  //         },
  //       }
  //     );

  //     if (!res.ok) {
  //       const text = await res.text();
  //       throw new Error(text || `Upload failed with status ${res.status}`);
  //     }

  //     const data = await res.json().catch(() => ({}));
  //     setStatus(data?.message || "Upload successful.");
  //     setUserContextFilesArray([]);
  //   } catch (err) {
  //     console.error(err);
  //     setStatus(err.message || "Upload failed.");
  //     alert("Upload failed. Please try again.");
  //   }
  // };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) setFile(selectedFile);
  };

  const handleUploadContextFile = async (e) => {
    e.preventDefault();
    setStatus("");

    if (!file) {
      alert("Please select a file to upload.");
      return;
    }

    // Only CSV now
    const lower = file.name.toLowerCase();
    if (!lower.endsWith(".csv")) {
      alert("Only .csv files are allowed.");
      return;
    }

    try {
      setIsUploading(true);
      const formData = new FormData();
      formData.append("file", file, file.name);

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/data/receive-user-data`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${userReducer.token}`,
          },
          body: formData,
        }
      );

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || `Upload failed with status ${response.status}`);
      }

      console.log("response", JSON.stringify(response));

      // const data = await response.json().catch(() => ({}));
      // console.log("data", data);
      setStatus("Upload successful.");
      // setContextFileExists(true);
      setFile(null);
      if (e.currentTarget && typeof e.currentTarget.reset === "function") {
        e.currentTarget.reset();
      }
      fetchUserContextDataFiles();
    } catch (err) {
      console.error(err);
      setStatus(err.message || "Upload failed.");
      alert("Upload failed. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed) return;

    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/chat/langflow`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${userReducer.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userMessage: trimmed,
          conversationId,
          messageHistoryArray: messageHistoryArray,
        }),
      }
    );

    let resJson = null;
    const contentType = response.headers.get("Content-Type");

    if (contentType?.includes("application/json")) {
      resJson = await response.json();
    }

    if (response.ok) {
      // if (resJson.user.isAdminForKvManagerWebsite) {
      console.log(resJson);
      // resJson.email = email;
      try {
        console.log("resJson", JSON.stringify(resJson));
        setMessageHistoryArray(resJson.messageHistoryArray);
        setConversationId(resJson.conversationId);
        setChatInput("");
      } catch (error) {
        console.error("Error logging in:", error.message);
      }
    } else {
      const errorMessage =
        resJson?.error || `There was a server error: ${response.status}`;
      console.error(errorMessage);
    }
  };

  const handleRefreshConversation = async () => {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/chat/conversation/${conversationId}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${userReducer.token}`,
          "Content-Type": "application/json",
        },
      }
    );

    let resJson = null;
    const contentType = response.headers.get("Content-Type");

    if (contentType?.includes("application/json")) {
      resJson = await response.json();
    }

    if (response.ok) {
      // if (resJson.user.isAdminForKvManagerWebsite) {
      console.log(resJson);
      // resJson.email = email;
      try {
        console.log("resJson", JSON.stringify(resJson));
        setMessageHistoryArray(resJson.messageHistoryArray);
        // setConversationId(resJson.conversationId);
      } catch (error) {
        console.error("Error logging in:", error.message);
      }
    } else {
      const errorMessage =
        resJson?.error || `There was a server error: ${response.status}`;
      console.error(errorMessage);
    }
  };

  return (
    <TemplateView>
      <main className={styles.main}>
        <div className={styles.divMain}>
          <h1 className={styles.title}>Chat with Samurai</h1>

          {/* ===== UPLOAD ===== */}
          {/* {userContextDataFilesArray.length > 0 ? ( */}

          <div className={styles.divUploadGroupSuper}>
            {/* ) : ( */}
            <div className={styles.divUploadGroup}>
              <h3>Upload</h3>
              <form
                onSubmit={handleUploadContextFile}
                encType="multipart/form-data"
                className={styles.form}
              >
                <div className={styles.divInputGroup}>
                  <label htmlFor="dbFileUpload">Upload data file (.csv):</label>
                  <input
                    id="dbFileUpload"
                    name="file"
                    type="file"
                    accept=".csv"
                    onChange={handleFileChange}
                    className={styles.inputField}
                  />
                </div>
                <button
                  type="submit"
                  className={styles.submitButton}
                  disabled={isUploading || !file}
                >
                  {isUploading ? "Uploading…" : "Upload"}
                </button>
              </form>
              {status && (
                <p aria-live="polite" className={styles.statusMsg}>
                  {status}
                </p>
              )}
            </div>

            <div className={styles.divManageUserContextDataFiles}>
              <h3>User Context Data Files</h3>
              <ul>
                {userContextDataFilesArray.map((filename, index) => (
                  <li key={index} className={styles.liBackups}>
                    <span>{filename}</span>
                    <button
                      className={styles.btnDelete}
                      onClick={() => handleDeleteUserContextDataFile(filename)}
                    >
                      X
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          {/* )} */}

          {/* ===== CHAT ===== */}
          <div className={styles.divChatGroup}>
            <div className={styles.divConversationGroup}>
              <h3>Conversation</h3>
              <input
                type="text"
                placeholder="Conversation ID"
                value={conversationId}
                onChange={(e) => setConversationId(e.target.value)}
                className={styles.inputField}
              />
              <button
                type="button"
                className={styles.submitButton}
                onClick={handleRefreshConversation}
              >
                Refresh
              </button>
            </div>

            <div
              className={styles.divChatHistory}
              role="log"
              aria-live="polite"
            >
              {messageHistoryArray.map((m, idx) => {
                const role = typeof m?.role === "string" ? m.role : "assistant";
                const content =
                  typeof m?.content === "string"
                    ? m.content
                    : m?.content != null
                    ? JSON.stringify(m.content)
                    : "";
                return (
                  <div
                    key={m?.id ?? idx}
                    className={`${styles.message} ${
                      role === "user" ? styles.fromUser : styles.fromSamurai
                    }`}
                  >
                    {content}
                  </div>
                );
              })}
            </div>

            <form
              className={styles.divChatInputGroup}
              onSubmit={handleSendMessage}
            >
              <input
                className={styles.chatInput}
                type="text"
                placeholder="Type a message…"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
              />
              <button
                type="submit"
                className={`${styles.submitButton} ${styles.chatSendButton}`}
                disabled={!chatInput.trim()}
              >
                Send
              </button>
            </form>
          </div>
        </div>
      </main>
    </TemplateView>
  );
}
