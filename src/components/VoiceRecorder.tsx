import React, { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Loader2, CheckCircle, AlertCircle } from 'lucide-react';

interface VoiceRecorderProps {
  onTranscriptionComplete: (text: string, extractedData: any) => void;
  onError: (error: string) => void;
}

interface ExtractedTaskData {
  assigneeName?: string;
  title?: string;
  priority?: string;
  description?: string;
  deadline?: string;
}

export default function VoiceRecorder({ onTranscriptionComplete, onError }: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (mediaRecorderRef.current && isRecording) {
        stopRecording();
      }
    };
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        setAudioBlob(audioBlob);
        await processAudio(audioBlob);
        
        // Stop all tracks
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);

      // Start timer
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

    } catch (error) {
      console.error('Error accessing microphone:', error);
      onError('Unable to access microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  };

  const processAudio = async (audioBlob: Blob) => {
    setIsProcessing(true);
    
    try {
      // Simulate voice-to-text processing
      // In a real implementation, this would call a speech-to-text API
      const transcription = await simulateSpeechToText(audioBlob);
      
      // Extract task data from transcription
      const extractedData = extractTaskData(transcription);
      
      onTranscriptionComplete(transcription, extractedData);
    } catch (error) {
      console.error('Error processing audio:', error);
      onError('Failed to process audio. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const simulateSpeechToText = async (audioBlob: Blob): Promise<string> => {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Return sample transcriptions based on recording duration
    if (recordingTime < 5) {
      return "सहायक आयुक्त श्री. पाटील यांना सांगा की उद्या सकाळी १० वाजेपर्यंत पाणीपट्टी वसुली मोहीम चा अहवाल सादर करावा.";
    } else if (recordingTime < 10) {
      return "सहायक आयुक्त श्री. पाटील यांना सांगा की उद्या सकाळी १० वाजेपर्यंत पाणीपट्टी वसुली मोहीम चा अहवाल सादर करावा. हे काम तातडीचे आहे.";
    } else {
      return "सहायक आयुक्त श्री. पाटील यांना सांगा की उद्या सकाळी १० वाजेपर्यंत पाणीपट्टी वसुली मोहीम चा अहवाल सादर करावा. हे काम तातडीचे आहे. संबंधित कागदपत्रे आणि फोटो सोबत जोडावेत.";
    }
  };

  const extractTaskData = (transcription: string): ExtractedTaskData => {
    const data: ExtractedTaskData = {};
    
    // Extract assignee name (patterns like "श्री. पाटील", "पाटील यांना")
    const assigneeMatch = transcription.match(/श्री\.?\s*([आ-ॿ\s]+)यांना|([आ-ॿ\s]+)यांना/);
    if (assigneeMatch) {
      data.assigneeName = assigneeMatch[1] || assigneeMatch[2];
    }
    
    // Extract task title/description
    if (transcription.includes('पाणीपट्टी वसुली')) {
      data.title = 'पाणीपट्टी वसुली मोहीम अहवाल';
      data.description = transcription;
    }
    
    // Extract priority
    if (transcription.includes('तातडीचे') || transcription.includes('Critical')) {
      data.priority = 'Critical';
    } else if (transcription.includes('उच्च') || transcription.includes('High')) {
      data.priority = 'High';
    }
    
    // Extract deadline
    const timeMatch = transcription.match(/(\d+)\s*वाजेपर्यंत|(\d+)\s*वाजेपूर्वी/);
    if (timeMatch) {
      const hour = parseInt(timeMatch[1] || timeMatch[2]);
      if (hour) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(hour, 0, 0, 0);
        data.deadline = tomorrow.toISOString();
      }
    }
    
    return data;
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const resetRecording = () => {
    setAudioBlob(null);
    setRecordingTime(0);
    audioChunksRef.current = [];
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="text-center">
        <h3 className="text-lg font-semibold mb-4">Voice Task Recording</h3>
        
        {!isRecording && !isProcessing && (
          <div className="space-y-4">
            <p className="text-gray-600">
              Click the microphone button and speak to create a task. The system will automatically extract task details.
            </p>
            <button
              onClick={startRecording}
              className="mx-auto bg-red-500 hover:bg-red-600 text-white rounded-full p-6 transition-colors duration-200"
            >
              <Mic className="w-8 h-8" />
            </button>
            <p className="text-sm text-gray-500">
              Example: "सहायक आयुक्त श्री. पाटील यांना सांगा की उद्या सकाळी १० वाजेपर्यंत पाणीपट्टी वसुली मोहीम चा अहवाल सादर करावा. हे काम तातडीचे आहे."
            </p>
          </div>
        )}

        {isRecording && (
          <div className="space-y-4">
            <div className="flex items-center justify-center space-x-2">
              <div className="animate-pulse bg-red-500 rounded-full w-4 h-4"></div>
              <span className="text-red-600 font-medium">Recording...</span>
              <span className="text-gray-600">{formatTime(recordingTime)}</span>
            </div>
            <button
              onClick={stopRecording}
              className="mx-auto bg-gray-500 hover:bg-gray-600 text-white rounded-full p-6 transition-colors duration-200"
            >
              <MicOff className="w-8 h-8" />
            </button>
            <p className="text-sm text-gray-500">
              Click to stop recording
            </p>
          </div>
        )}

        {isProcessing && (
          <div className="space-y-4">
            <div className="flex items-center justify-center space-x-2">
              <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
              <span className="text-gray-600">Processing voice recording...</span>
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-700">
                Converting speech to text and extracting task details...
              </p>
            </div>
          </div>
        )}

        {audioBlob && !isProcessing && (
          <div className="space-y-4">
            <div className="flex items-center justify-center space-x-2">
              <CheckCircle className="w-6 h-6 text-green-500" />
              <span className="text-green-600 font-medium">Recording completed!</span>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="text-sm text-green-700">
                Task details have been extracted and populated in the form.
              </p>
            </div>
            <button
              onClick={resetRecording}
              className="text-blue-600 hover:text-blue-700 text-sm underline"
            >
              Record another task
            </button>
          </div>
        )}
      </div>

      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h4 className="font-medium text-gray-700 mb-2">Voice Commands Guide:</h4>
        <ul className="text-sm text-gray-600 space-y-1">
          <li>• Mention officer name: "श्री. पाटील यांना सांगा..."</li>
          <li>• Specify task: "...पाणीपट्टी वसुली मोहीम चा अहवाल..."</li>
          <li>• Set priority: "...हे काम तातडीचे आहे" (Critical)</li>
          <li>• Set deadline: "...उद्या सकाळी १० वाजेपर्यंत..."</li>
        </ul>
      </div>
    </div>
  );
}
