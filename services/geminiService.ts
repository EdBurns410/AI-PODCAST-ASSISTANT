import { GoogleGenAI, Type, Modality } from "@google/genai";
import type { UserProfile, BriefingData, Task, ArticleSection, OrbitCustomization, GroundingChunk } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.error("API_KEY environment variable not set. Please ensure it is configured.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const briefingSchema = {
    type: Type.OBJECT,
    properties: {
        article: {
            type: Type.ARRAY,
            description: "A list of sections for the article. Focus on actionable news and insights.",
            items: {
                type: Type.OBJECT,
                properties: {
                    heading: { type: Type.STRING, description: "The heading for this article section." },
                    content: { type: Type.STRING, description: "The markdown content for this article section. Include links where relevant. This should be a concise summary, with opportunities for the user to 'dive deeper'." },
                },
                required: ["heading", "content"],
            },
        },
        podcastScript: {
            type: Type.STRING,
            description: "The full, conversational script for the audio podcast. It should be engaging and news-focused.",
        },
        keyTopics: {
            type: Type.ARRAY,
            description: "A list of 3-5 key topics or keywords from the article, like 'AI in Healthcare', 'Market Trends', 'Geopolitics'.",
            items: { type: Type.STRING }
        }
    },
    required: ["article", "podcastScript", "keyTopics"],
};

const taskResponseSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            text: { type: Type.STRING, description: 'The description of the task. Should be highly actionable.' },
            type: { type: Type.STRING, enum: ['finance', 'learning', 'health', 'admin', 'fun', 'other', 'email'] },
            priority: { type: Type.STRING, enum: ['now', 'this week', 'later'] },
            time: { type: Type.INTEGER, description: 'Estimated time in minutes to complete the task.' },
        },
        required: ["text", "type", "priority", "time"]
    },
};

export const generateImage = async (prompt: string): Promise<string | null> => {
    try {
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: prompt,
            config: {
              numberOfImages: 1,
              outputMimeType: 'image/png',
            },
        });
        
        if (response.generatedImages && response.generatedImages.length > 0) {
            return response.generatedImages[0].image.imageBytes;
        }
        return null;
    } catch (error) {
        console.error("Error generating image:", error);
        return null;
    }
};

export const generateBriefing = async (profile: UserProfile, customization?: OrbitCustomization): Promise<Omit<BriefingData, 'tasks'>> => {
    try {
        const customFocus = customization?.customTopic
            ? `\n**Special Focus for Today:** For this specific briefing, make the central theme about: "${customization.customTopic}". All content should relate to this focus.`
            : '';

        const memoryContext = profile.memory && profile.memory.length > 0
            ? `\n**User Memory & Preferences (Highest Importance):** The user has explicitly told you these things. Use them to guide content selection and tone. ${JSON.stringify(profile.memory.slice(-5))}` // Use last 5 memories
            : '';

        const mutedTopicsContext = profile.mutedTopics && profile.mutedTopics.length > 0
            ? `\n**Topics to AVOID (Highest Importance):** The user has explicitly muted these topics. Do NOT include any content related to: ${profile.mutedTopics.join(', ')}.`
            : '';

        const preferredTopicsContext = profile.deepDiveTopics && profile.deepDiveTopics.length > 0
            ? `\n**Preferred Topics (High Importance):** The user has shown interest in these topics. Prioritize content related to: ${profile.deepDiveTopics.join(', ')}.`
            : ``;
            
        const topicHistoryContext = profile.topicHistory && profile.topicHistory.length > 0
            ? `\n**Recent Topics:** You have recently covered these topics: ${profile.topicHistory.join(', ')}. Do NOT repeat these topics unless there is a significant, new development. If so, frame it as an "update on a developing story".`
            : '';

        const personalDetailsContext = profile.personalDetails
            ? `\n**User Personal Details:**
               - Profession: ${profile.personalDetails.profession || 'Not specified'}
               - Family Status: ${profile.personalDetails.familyStatus || 'Not specified'}
               - Gender: ${profile.personalDetails.gender || 'Not specified'}
               - Health Goals: ${profile.personalDetails.healthGoals || 'Not specified'}`
            : '';

        const prompt = `
            You are Orbit, a personal AI companion. Generate a personalized morning briefing for ${profile.name}.
            Your primary goal is to deliver actionable, breaking news and create concrete to-do items.
            You have access to real-time information. Today is ${new Date().toDateString()}.
            ${customFocus}
            ${memoryContext}
            ${mutedTopicsContext}
            ${preferredTopicsContext}
            ${topicHistoryContext}
            ${personalDetailsContext}

            **User Profile:**
            - Name: ${profile.name}
            - Location: ${profile.location || 'Not specified'}
            - Interests: ${profile.interests.join(', ')}
            - Detailed Interests: ${profile.detailedInterests || 'None'}
            - Money Goal: ${profile.goals.money}
            - Life Goal: ${profile.goals.life}
            - Preferred Length: ${profile.preferences.length}
            - Preferred Tone: ${profile.preferences.tone}
            
            **Instructions:**
            1.  Create a well-structured article with 3-5 sections. Focus on news, developments, and insights.
            2.  Personalize heavily. Connect news/topics to the user's location, interests, goals, explicit memories, and personal details. Prioritize preferred topics and strictly avoid muted topics.
            3.  Based on the article, write a conversational, news-style podcast script for a single narrator.
            4.  Extract 3-5 main keywords or topics from the article. These will become the user's topic history.
            5.  Return a valid JSON object matching the required schema.
        `;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: briefingSchema,
                // FIX: Per API guidelines, grounding tools (googleSearch, googleMaps) cannot be used
                // with responseMimeType: "application/json" and a responseSchema. Removing 'tools'
                // to ensure a valid JSON response is received.
            }
        });

        const jsonText = response.text.replace(/```json|```/g, '').trim();
        const data = JSON.parse(jsonText) as { article: Omit<ArticleSection, 'imageBase64'>[], podcastScript: string, keyTopics: string[] };

        const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks as GroundingChunk[] || [];

        const imagePromises = data.article.map(section => {
             const imagePrompt = `A digital illustration for a news article titled "${section.heading}". Style: modern, clean, slightly abstract. Theme: ${section.content.substring(0, 200)}`;
             return generateImage(imagePrompt);
        });

        const images = await Promise.all(imagePromises);

        const articleWithImages = data.article.map((section, index) => ({
            ...section,
            imageBase64: images[index],
        }));

        return {
            article: articleWithImages,
            podcastScript: data.podcastScript || "Sorry, I couldn't generate the podcast script.",
            keyTopics: data.keyTopics || [],
            sources,
        };

    } catch (error) {
        console.error("Error generating briefing:", error);
        return {
            article: [{ heading: "Generation Error", content: "An error occurred while generating your briefing. Please try again later." }],
            podcastScript: "An error occurred while generating the podcast audio.",
            keyTopics: [],
            sources: [],
        };
    }
};

export const generateDeeperDive = async (topic: string, context: string): Promise<string> => {
    try {
        const prompt = `A user is reading an article section and wants to "Dive Deeper".
        
        **Original Topic:** ${topic}
        **Original Article Context:**
        ---
        ${context}
        ---

        Please provide a more detailed explanation. Expand on the key points, provide more data, background information, and potential future implications. Structure your response in well-written markdown. Do not repeat the original content.
        `;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });

        return response.text.trim();

    } catch (error) {
        console.error("Error generating deeper dive:", error);
        return "Sorry, an error occurred while trying to get more details on this topic.";
    }
}

export const processArticleSection = async (action: 'summarize' | 'simplify', content: string): Promise<string> => {
    try {
        const prompts = {
            summarize: `Summarize the following text into a few key bullet points using markdown:\n\n---\n${content}`,
            simplify: `Explain the following text in simple, easy-to-understand terms, as if for a beginner:\n\n---\n${content}`,
        };

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompts[action],
        });

        return response.text.trim();
    } catch (error) {
        console.error(`Error during article action '${action}':`, error);
        return "Sorry, an error occurred while processing this section.";
    }
};

export const generateTasks = async (profile: UserProfile, articleSections: ArticleSection[]): Promise<Task[]> => {
    try {
        const articleContent = articleSections.map(s => `## ${s.heading}\n${s.content}`).join('\n\n');
        const emailInstruction = profile.settings?.emailIntegration
            ? "Additionally, create 1-2 tasks that seem to be summaries of important to-do items from a user's email inbox. Mark these with the 'email' type."
            : "";
        
        const prompt = `
            Based on the user profile and this news-focused briefing, generate 3-5 highly actionable tasks.
            The tasks should be concrete 'to-dos', not just suggestions to read something.
            ${emailInstruction}

            **User Profile:**
            - Interests: ${profile.interests.join(', ')}, ${profile.detailedInterests}
            - Money Goal: ${profile.goals.money}
            - Life Goal: ${profile.goals.life}

            **Briefing Article Content:**
            ---
            ${articleContent}
            ---
        `;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: taskResponseSchema,
            }
        });

        const jsonText = response.text.trim();
        const rawTasks = JSON.parse(jsonText) as Omit<Task, 'id' | 'completed'>[];

        return rawTasks.map(task => ({
            ...task,
            id: crypto.randomUUID(),
            completed: false,
        }));
    } catch (error) {
        console.error("Error generating tasks:", error);
        return [{
            id: crypto.randomUUID(),
            text: "Review today's briefing and identify one key takeaway.",
            type: 'learning',
            priority: 'now',
            time: 5,
            completed: false,
        }];
    }
};

export const generateAudio = async (script: string, voice: UserProfile['preferences']['voice']): Promise<string | null> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-preview-tts",
            contents: [{ parts: [{ text: script }] }],
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: voice },
                    },
                },
            },
        });
        
        const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        return base64Audio || null;
    } catch (error)
 {
        console.error("Error generating audio:", error);
        return null;
    }
};