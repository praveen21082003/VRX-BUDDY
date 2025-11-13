// icons imports
import { RxCross2 } from "react-icons/rx"; // close icon
import { BiSolidSend } from "react-icons/bi"; // send icon

import { useState } from "react";

// components imports
import Conversationbox from "./Conversationbox";
import Welcome from "./Welcome";
import Form from "./Form"

function Chatbox({ setShowChat }) {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);


  const sendQuestion = async () => {
    if (loading || !question.trim()) return;

    setLoading(true);
    const userQuestion = question;
    setQuestion("");

    // show user question + bot placeholder
    setMessages((prev) => [
      ...prev,
      { role: "user", content: userQuestion },
      { role: "bot", content: "", loading: true },
    ]);

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URI}/answer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: userQuestion }),
        credentials: "include",
      });



      // Form request 403
      if (response.status === 403) {
        setLoading(false);
        const data = await response.json();
        setMessages(prev => {
          const updated = [...prev];
          updated[updated.length - 1] = {
            ...updated[updated.length - 1],
            content: data.details || "Need to submit the form to continue.",
            loading: false,
          };
          return updated;
        });

        setTimeout(() => {
          setMessages(prev => [
            ...prev,
            {
              role: "bot",
              content: (
                <div>
                  <Form />
                </div>
              ),
              loading: false,
            },
          ]);
        }, 800);

        return;
      }




      // Normal response 200
      if (response.ok) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let done = false;

        while (!done) {
          const { value, done: doneReading } = await reader.read();
          done = doneReading;

          if (value) {
            const chunk = decoder.decode(value, { stream: true });

            setMessages((prev) => {
              const updated = [...prev];
              updated[updated.length - 1] = {
                ...updated[updated.length - 1],
                content: updated[updated.length - 1].content + chunk,
                loading: false,
              };
              return updated;
            });
          }
        }
      }




      //Others error response
      else {
        throw new Error(`Unexpected server response: ${response.status}`);
      }



    } catch (err) {
      setLoading(false);
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          role: "bot",
          content: "⚠️ Something went wrong. Please try again.",
          loading: false,
        };
        return updated;
      });
    } finally {
      setLoading(false);
    }
  };

  
  return (
    <div className="fixed bottom-24 right-2 sm:right-10 
      w-[90%] sm:w-[400px] lg:w-[550px] 
      h-[600px] sm:h-[80vh]
      bg-gray-200 shadow-lg rounded-xl flex flex-col">

      {/* Header */}
      <header className="h-[10%] bg-[#840227] text-white rounded-t-xl flex justify-between p-2 text-xl items-center">
        VRNeXGen Buddy
        <div className="flex items-center gap-2">
          <button
            className="h-7 px-3 bg-[#f5f5f5] rounded-xl text-xs text-black hover:scale-110 transition-transform"
            onClick={() => setMessages([])}
          >
            New Chat
          </button>
          <button className="text-lg" onClick={() => setShowChat(false)}>
            <RxCross2 />
          </button>
        </div>
      </header>

      {/* Body */}
      <div className="h-full p-2 overflow-y-scroll overflow-x-hidden flex flex-col justify-center">
        {(messages.length === 0)? <Welcome /> : <Conversationbox Messages={messages} loading={loading} />}
      </div>

      {/* Footer */}
      <footer className="h-[10%] flex p-2 sm:p-3 items-center gap-2 rounded-b-xl">
        <input
          placeholder="How can I help you today?"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendQuestion()}
          className="flex-1 p-2 h-9 sm:h-10 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#840227] text-sm sm:text-base bg-gray-100"
        />
        <button
          className="bg-[#840227] text-white px-3 py-2 sm:px-4 rounded-lg hover:opacity-90 flex items-center justify-center disabled:opacity-50"
          onClick={sendQuestion}
          disabled={loading}
        >
          <BiSolidSend />
        </button>
      </footer>
    </div>
  );
}

export default Chatbox;
