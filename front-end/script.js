document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const chatBox = document.getElementById('chat-box');

    /**
     * Appends a message to the chat box.
     * @param {string} text - The message text.
     * @param {string} sender - The sender type ('user' or 'bot').
     * @param {string|null} id - An optional ID for the message element.
     * @returns {HTMLElement} The created message element.
     */
    const addMessage = (text, sender, id = null) => {
        const messageElement = document.createElement('div');
        // Using a generic 'message' class for common styling
        messageElement.classList.add('message', `${sender}-message`);
        messageElement.textContent = text;
        if (id) {
            messageElement.id = id;
        }
        chatBox.appendChild(messageElement);
        // Scroll to the bottom to show the latest message
        chatBox.scrollTop = chatBox.scrollHeight;
        return messageElement;
    };

    /**
     * Handles the form submission to send a message to the backend.
     * @param {Event} event - The form submission event.
     */
    const handleChatSubmit = async (event) => {
        event.preventDefault();
        const userMessage = userInput.value.trim();

        if (!userMessage) {
            return; // Don't send empty messages
        }

        // 1. Add user's message to the chat box
        addMessage(userMessage, 'user');
        const userMessageForApi = userInput.value; // Keep original for API
        userInput.value = ''; // Clear the input field immediately

        // 2. Show a temporary "Thinking..." message
        const thinkingMessageElement = addMessage('Thinking...', 'bot', 'thinking-message');

        try {
            // 3. Send the user's message to the backend API
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    messages: [{ role: 'user', content: userMessageForApi }],
                }),
            });

            if (!response.ok) {
                // Handle HTTP errors like 404 or 500
                throw new Error(`Server responded with status: ${response.status}`);
            }

            const data = await response.json();

            // 4. Replace "Thinking..." with the AI's reply or an error
            if (data && data.result) {
                thinkingMessageElement.textContent = data.result;
            } else {
                thinkingMessageElement.textContent = 'Sorry, no response received.';
            }

        } catch (error) {
            console.error('Failed to get response:', error);
            // 5. If an error occurs, show an error message
            thinkingMessageElement.textContent = 'Failed to get response from server.';
            thinkingMessageElement.classList.add('error-message'); // Optional: for styling errors
        } finally {
            // Clean up the temporary ID so it can't be selected again
            thinkingMessageElement.removeAttribute('id');
        }
    };

    chatForm.addEventListener('submit', handleChatSubmit);
});
