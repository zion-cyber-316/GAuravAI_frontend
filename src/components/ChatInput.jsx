import {
  Code2,
  FileText,
  Globe,
  ImageIcon,
  MessageSquare,
  Mic,
  MicOff,
  Paperclip,
  Presentation,
  Send,
  X,
  Zap
} from "lucide-react";

import React, { useEffect, useRef, useState } from "react";

import sendMessage from "../features/sendMessage";

import { useDispatch, useSelector } from "react-redux";

import {
  addMessage,
  setArtifacts,
  setIsLoading,
  setMessages
} from "../redux/messageSlice";

import { createConversation } from "../features/createConversation";

import {
  addConversation,
  setConvTitle,
  setSelectedConversation
} from "../redux/conversationSlice";

import { updateConversation } from "../features/updateConversation";


function ChatInput() {

  const [value, setValue] = useState("");
  const [selectedAgent, setSelectedAgent] = useState("Auto");
  const [selectedFile, setSelectedFile] = useState(null);
  const [listening, setListening] = useState(false);

  const recognitionRef = useRef(null);
  const fileRef = useRef(null);

  const dispatch = useDispatch();

  const { selectedConversation } = useSelector(
    state => state.conversation
  );

  const { isLoading } = useSelector(
    state => state.message
  );


  // Speech Recognition

  useEffect(() => {

    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();

    recognition.lang = "en-US";
    recognition.interimResults = true;
    recognition.continuous = true;

    recognition.onresult = (event) => {

      let transcript = "";

      for (
        let index = event.resultIndex;
        index < event.results.length;
        index++
      ) {
        transcript += event.results[index][0].transcript;
      }

      setValue(prev => prev + " " + transcript);

    };

    recognition.onend = () => {
      setListening(false);
    };

    recognition.onerror = () => {
      setListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
    };

  }, []);


  const toggleMic = () => {

    if (!recognitionRef.current) {
      alert("Speech recognition not supported");
      return;
    }

    if (listening) {
      recognitionRef.current.stop();
      setListening(false);
    } else {
      recognitionRef.current.start();
      setListening(true);
    }

  };


  // Send Message

  const handleSendMessage = async () => {

    const prompt = value.trim();

    if ((!prompt && !selectedFile) || isLoading) return;

    dispatch(setIsLoading(true));

    try {

      let conversation = selectedConversation;

      // Create conversation if not exists

      if (!conversation) {

        dispatch(setMessages([]));

        const conv = await createConversation();

        if (!conv?._id) {
          throw new Error("Failed to create conversation");
        }

        dispatch(setSelectedConversation(conv));
        dispatch(addConversation(conv));

        conversation = conv;

      }


      // Update conversation title

      if (conversation.title === "New Chat" && prompt) {

        await updateConversation({
          id: conversation._id,
          title: prompt.slice(0, 40)
        });

        dispatch(
          setConvTitle({
            conversationId: conversation._id,
            title: prompt.slice(0, 40)
          })
        );

      }


      // Prepare FormData

      const formData = new FormData();

      formData.append("prompt", prompt);

      formData.append(
        "conversationId",
        conversation._id
      );

      formData.append(
        "agent",
        selectedAgent.toLowerCase()
      );

      if (selectedFile) {
        formData.append("file", selectedFile);
      }


      // Add user message

      dispatch(
        addMessage({
          role: "user",
          content: prompt
        })
      );

      setValue("");
      setSelectedFile(null);

      if (fileRef.current) {
        fileRef.current.value = "";
      }


      // API Request

      const data = await sendMessage(formData);

      console.log("API Response:", data);


      if (!data) {
        throw new Error("Empty response from server");
      }


      // Extract response safely

      const answer =
        data.answer ||
        data.aiResponse ||
        data.message ||
        "No response received";


      // Handle artifacts safely

      const artifacts = Array.isArray(data.artifacts)
        ? data.artifacts
        : [];

      // Handle images safely

      const images = Array.isArray(data.images)
        ? data.images
        : [];


      console.log("Answer:", answer);
      console.log("Artifacts:", artifacts);
      console.log("Images:", images);


      // Update artifacts only when available

      dispatch(setArtifacts(artifacts));


      // Add assistant message

      dispatch(
        addMessage({
          role: "assistant",
          content: answer,
          images: images,
          artifacts: artifacts
        })
      );


    } catch (error) {

      console.error("Chat Error:", error);

      dispatch(
        addMessage({
          role: "assistant",
          content:
            error?.response?.data?.message ||
            error?.message ||
            "Something went wrong. Please try again."
        })
      );

    } finally {

      dispatch(setIsLoading(false));

    }

  };


  // Agents

  const agents = [
    {
      id: "auto",
      icon: Zap,
      label: "Auto"
    },
    {
      id: "chat",
      icon: MessageSquare,
      label: "Chat"
    },
    {
      id: "coding",
      icon: Code2,
      label: "Coding"
    },
    {
      id: "pdf",
      icon: FileText,
      label: "PDF"
    },
    {
      id: "ppt",
      icon: Presentation,
      label: "PPT"
    },
    {
      id: "vision",
      icon: ImageIcon,
      label: "Vision"
    },
    {
      id: "search",
      icon: Globe,
      label: "Search"
    }
  ];


  return (

    <div className="w-full overflow-hidden px-3 md:px-5 py-4 border-t border-white/[0.06] bg-[#0d0f14]">

      <div className="flex flex-col gap-2 bg-white/[0.03] border border-white/[0.07] rounded-2xl px-4 pt-3.5 pb-3">


        {/* Agent Selection */}

        <div className="flex w-[80%] gap-2 pr-2 flex-wrap">

          {agents.map(agent => {

            const isActive = selectedAgent === agent.label;

            const Icon = agent.icon;

            return (

              <button
                key={agent.id}
                type="button"
                disabled={isLoading}
                onClick={() => setSelectedAgent(agent.label)}
                className={`
                  flex-shrink-0
                  cursor-pointer
                  inline-flex
                  items-center
                  gap-1.5
                  px-3
                  py-2
                  rounded-full
                  text-xs
                  font-medium
                  border
                  transition-all

                  ${
                    isActive
                      ? "bg-gradient-to-r from-indigo-500 to-violet-600 text-white border-transparent shadow-[0_1px_8px_rgba(99,102,241,.35)]"
                      : "bg-white/[0.03] text-slate-400 border-white/[0.06] hover:bg-white/[0.07]"
                  }
                `}
              >

                <Icon
                  size={14}
                  className={
                    isActive
                      ? "text-white"
                      : "text-slate-500"
                  }
                />

                {agent.label}

              </button>

            );

          })}

        </div>


        {/* Selected File */}

        {selectedFile && (

          <div className="my-3">

            <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2">

              {selectedFile.type === "application/pdf" ? (

                <FileText
                  size={16}
                  className="text-red-400"
                />

              ) : selectedFile.type.startsWith("image/") ? (

                <img
                  src={URL.createObjectURL(selectedFile)}
                  className="h-10 w-10 rounded-xl object-cover"
                  alt="Selected file"
                />

              ) : null}

              <div>

                <p className="text-xs text-white">
                  {selectedFile.name}
                </p>

                <p className="text-[10px] text-slate-500">
                  {(selectedFile.size / 1024).toFixed(2)} KB
                </p>

              </div>

              <button
                type="button"
                className="ml-2"
                onClick={() => {
                  setSelectedFile(null);
                  fileRef.current.value = "";
                }}
              >
                <X
                  size={14}
                  className="text-slate-500 hover:text-white"
                />
              </button>

            </div>

          </div>

        )}


        {/* Textarea */}

        <textarea
          placeholder="Ask Anything..."
          onChange={e => setValue(e.target.value)}
          value={value}
          disabled={isLoading}
          onKeyDown={e => {
            if (
              e.key === "Enter" &&
              !e.shiftKey
            ) {
              e.preventDefault();
              handleSendMessage();
            }
          }}
          className="w-full bg-transparent outline-none resize-none text-[14px] text-slate-200 placeholder:text-slate-600 leading-relaxed [scrollbar-width:none] [&::-webkit-scrollbar]:hidden disabled:opacity-50"
          rows={3}
        />


        {/* Bottom Controls */}

        <div className="flex items-center justify-between">

          <div className="flex items-center gap-1">


            {/* File Input */}

            <input
              type="file"
              accept=".pdf,image/*"
              hidden
              ref={fileRef}
              onChange={e => {

                const file = e.target.files?.[0];

                if (file) {
                  setSelectedFile(file);
                }

              }}
            />


            <button
              type="button"
              disabled={isLoading}
              className="flex items-center justify-center w-8 h-8 rounded-lg text-slate-600 hover:text-slate-400 hover:bg-white/[0.05] border border-transparent hover:border-white/[0.06] transition-all duration-150 bg-transparent cursor-pointer"
              onClick={() => fileRef.current?.click()}
            >
              <Paperclip size={16} />
            </button>


            {/* Microphone */}

            <button
              type="button"
              onClick={toggleMic}
              disabled={isLoading}
              className={`flex items-center justify-center w-8 h-8 rounded-lg transition-all duration-150 cursor-pointer ${
                listening
                  ? "bg-red-500 text-white"
                  : "text-slate-600 hover:bg-white/[0.05]"
              }`}
            >

              {listening ? (
                <Mic size={16} />
              ) : (
                <MicOff size={16} />
              )}

            </button>

          </div>


          {/* Send Button */}

          <button
            type="button"
            disabled={(!value.trim() && !selectedFile) || isLoading}
            onClick={handleSendMessage}
            className={`flex items-center justify-center w-8 h-8 rounded-lg border-none transition-all duration-150 ${
              value.trim() || selectedFile
                ? "bg-gradient-to-br from-indigo-500 to-violet-700 hover:opacity-90 text-white cursor-pointer"
                : "bg-white/[0.05] text-slate-600 cursor-not-allowed"
            }`}
          >

            {isLoading ? (
              <span className="text-xs animate-spin">◌</span>
            ) : (
              <Send size={15} />
            )}

          </button>

        </div>

      </div>

    </div>

  );

}

export default ChatInput;