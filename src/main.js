// Main application functionality for Laude Code Review Dashboard

class CodeReviewDashboard {
    constructor() {
        this.socket = null;
        this.currentReview = null;
        this.teamMembers = [];
        this.aiAnalysis = {};
        this.init();
    }

    async init() {
        await this.loadSampleData();
        this.initSocket();
        this.initCharts();
        this.initEventListeners();
        this.startAIAnalysis();
        this.simulateRealTimeUpdates();
    }

    async loadSampleData() {
        // Sample code content
        const sampleCode = `import React from 'react';
import PropTypes from 'prop-types';

const Button = ({ 
    children, 
    variant = 'primary', 
    size = 'medium', 
    disabled = false, 
    onClick 
}) => {
    const baseClasses = 'btn transition-all duration-200';
    const variantClasses = {
        primary: 'bg-blue-600 hover:bg-blue-700 text-white',
        secondary: 'bg-gray-600 hover:bg-gray-700 text-white',
        danger: 'bg-red-600 hover:bg-red-700 text-white'
    };
    
    const sizeClasses = {
        small: 'px-3 py-1 text-sm',
        medium: 'px-4 py-2',
        large: 'px-6 py-3 text-lg'
    };
    
    const classes = [
        baseClasses,
        variantClasses[variant],
        sizeClasses[size],
        disabled && 'opacity-50 cursor-not-allowed'
    ].filter(Boolean).join(' ');
    
    return (
        <button 
            className={classes}
            disabled={disabled}
            onClick={onClick}
        >
            {children}
        </button>
    );
};

Button.propTypes = {
    children: PropTypes.node.isRequired,
    variant: PropTypes.oneOf(['primary', 'secondary', 'danger']),
    size: PropTypes.oneOf(['small', 'medium', 'large']),
    disabled: PropTypes.bool,
    onClick: PropTypes.func
};

export default Button;`;

        // Render code with syntax highlighting
        this.renderCode(sampleCode);

        // Load sample comments
        this.loadSampleComments();

        // Load team members
        this.loadTeamMembers();

        // Load AI suggestions
        this.loadAISuggestions();
    }

    renderCode(code) {
        const codeContainer = document.getElementById('codeEditor');
        const lines = code.split('\n');
        
        codeContainer.innerHTML = lines.map((line, index) => {
            const lineNumber = index + 1;
            // Simple syntax highlighting
            let highlightedLine = line
                .replace(/\b(import|from|const|let|var|function|return|if|else|for|while)\b/g, '<span class="keyword">$1</span>')
                .replace(/\b(React|PropTypes)\b/g, '<span class="type">$1</span>')
                .replace(/\b(Button|children|variant|size|disabled|onClick)\b/g, '<span class="variable">$1</span>')
                .replace(/\b(true|false|null|undefined)\b/g, '<span class="literal">$1</span>')
                .replace(/\/\/.*$/g, '<span class="comment">$&</span>');

            return `<div class="code-line" data-line="${lineNumber}">${highlightedLine}</div>`;
        }).join('');
    }

    loadSampleComments() {
        const comments = [
            {
                author: 'Sarah Chen',
                time: '2 hours ago',
                text: 'Consider adding a loading state prop for async operations.'
            },
            {
                author: 'Mike Rodriguez',
                time: '1 hour ago',
                text: 'The PropTypes could be more specific. Maybe use shape() for complex objects?'
            },
            {
                author: 'AI Assistant',
                time: '30 minutes ago',
                text: 'This component follows React best practices. Good separation of concerns.'
            }
        ];

        this.renderComments(comments);
    }

    renderComments(comments) {
        const commentsList = document.getElementById('commentsList');
        commentsList.innerHTML = comments.map(comment => `
            <div class="comment">
                <div class="comment-header">
                    <span class="comment-author">${comment.author}</span>
                    <span class="comment-time">${comment.time}</span>
                </div>
                <div class="comment-text">${comment.text}</div>
            </div>
        `).join('');
    }

    loadTeamMembers() {
        this.teamMembers = [
            { name: 'Anurag', role: 'Team Lead', status: 'online' },
            { name: 'Sarah Chen', role: 'Frontend Dev', status: 'online' },
            { name: 'Mike Rodriguez', role: 'Backend Dev', status: 'online' },
            { name: 'Emma Wilson', role: 'UX Designer', status: 'offline' },
            { name: 'David Kim', role: 'DevOps', status: 'offline' },
            { name: 'Lisa Wang', role: 'QA Engineer', status: 'online' }
        ];

        this.renderTeamMembers();
    }

    renderTeamMembers() {
        const teamContainer = document.getElementById('teamMembers');
        teamContainer.innerHTML = this.teamMembers.map(member => `
            <div class="team-member">
                <div class="member-avatar">
                    ${member.name.charAt(0)}
                </div>
                <div class="member-info">
                    <div class="member-name">${member.name}</div>
                    <div class="member-role">${member.role}</div>
                </div>
                <div class="member-status ${member.status}"></div>
            </div>
        `).join('');
    }

    loadAISuggestions() {
        const suggestions = [
            'Consider using TypeScript instead of PropTypes for better type safety',
            'Add aria-label for better accessibility',
            'Implement forwardRef to support ref forwarding',
            'Add storybook stories for component documentation',
            'Consider extracting CSS classes to a separate stylesheet'
        ];

        const suggestionsList = document.getElementById('aiSuggestions');
        suggestionsList.innerHTML = suggestions.map(suggestion => 
            `<li>${suggestion}</li>`
        ).join('');
    }

    initSocket() {
        // Simulate WebSocket connection for real-time features
        console.log('Initializing real-time socket connection...');
        
        // In a real app, this would connect to a WebSocket server
        // For demo purposes, we'll simulate socket behavior
        this.socket = {
            on: (event, callback) => {
                console.log(`Socket listening for ${event}`);
                // Store callbacks for simulated events
                if (!this.socketHandlers) this.socketHandlers = {};
                this.socketHandlers[event] = callback;
            },
            emit: (event, data) => {
                console.log(`Socket emitting ${event}:`, data);
                
                // Simulate server responses
                setTimeout(() => {
                    if (event === 'newComment' && this.socketHandlers['commentAdded']) {
                        this.socketHandlers['commentAdded']({
                            ...data,
                            author: data.author || 'Team Member',
                            time: 'Just now'
                        });
                    }
                }, 100);
            }
        };

        this.socket.on('commentAdded', (comment) => {
            this.addComment(comment);
        });

        this.socket.on('teamUpdate', (update) => {
            this.updateTeamStatus(update);
        });

        this.socket.on('analysisUpdate', (analysis) => {
            this.updateAIAnalysis(analysis);
        });
    }

    initCharts() {
        // Review timeline chart
        const reviewCtx = document.getElementById('reviewChart').getContext('2d');
        new Chart(reviewCtx, {
            type: 'line',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                datasets: [{
                    label: 'Reviews Completed',
                    data: [12, 19, 15, 22, 18, 8, 14],
                    borderColor: '#6366f1',
                    backgroundColor: 'rgba(99, 102, 241, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        labels: {
                            color: '#b0b0d0'
                        }
                    }
                },
                scales: {
                    x: {
                        grid: {
                            color: '#2d2d4d'
                        },
                        ticks: {
                            color: '#b0b0d0'
                        }
                    },
                    y: {
                        grid: {
                            color: '#2d2d4d'
                        },
                        ticks: {
                            color: '#b0b0d0'
                        }
                    }
                }
            }
        });

        // Quality score chart
        const qualityCtx = document.getElementById('qualityChart').getContext('2d');
        new Chart(qualityCtx, {
            type: 'doughnut',
            data: {
                labels: ['Excellent', 'Good', 'Needs Work', 'Poor'],
                datasets: [{
                    data: [45, 30, 15, 10],
                    backgroundColor: [
                        '#10b981',
                        '#3b82f6',
                        '#f59e0b',
                        '#ef4444'
                    ],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: '#b0b0d0',
                            font: {
                                size: 12
                            }
                        }
                    }
                }
            }
        });
    }

    initEventListeners() {
        // Comment submission
        const commentInput = document.getElementById('commentInput');
        const addCommentBtn = document.getElementById('addCommentBtn');
        
        addCommentBtn.addEventListener('click', () => {
            this.addNewComment(commentInput.value);
            commentInput.value = '';
        });

        commentInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.addNewComment(commentInput.value);
                commentInput.value = '';
            }
        });

        // Chat functionality
        const chatInput = document.getElementById('chatInput');
        const sendChatBtn = document.getElementById('sendChatBtn');
        
        sendChatBtn.addEventListener('click', () => {
            this.sendChatMessage(chatInput.value);
            chatInput.value = '';
        });

        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendChatMessage(chatInput.value);
                chatInput.value = '';
            }
        });

        // Navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
                link.classList.add('active');
                
                // In a real app, this would load different sections
                console.log('Navigating to:', link.getAttribute('href'));
            });
        });
    }

    addNewComment(text) {
        if (!text.trim()) return;

        const newComment = {
            author: 'You',
            time: 'Just now',
            text: text
        };

        // Simulate real-time broadcast
        this.socket.emit('newComment', newComment);
        this.addComment(newComment);
    }

    addComment(comment) {
        const commentsList = document.getElementById('commentsList');
        const commentElement = document.createElement('div');
        commentElement.className = 'comment';
        commentElement.innerHTML = `
            <div class="comment-header">
                <span class="comment-author">${comment.author}</span>
                <span class="comment-time">${comment.time}</span>
            </div>
            <div class="comment-text">${comment.text}</div>
        `;
        
        commentsList.appendChild(commentElement);
        commentsList.scrollTop = commentsList.scrollHeight;

        // Add visual feedback
        commentElement.style.animation = 'fadeInUp 0.3s ease';
        setTimeout(() => {
            commentElement.style.animation = '';
        }, 300);
    }

    sendChatMessage(message) {
        if (!message.trim()) return;

        const chatMessages = document.getElementById('chatMessages');
        const messageElement = document.createElement('div');
        messageElement.className = 'chat-message';
        messageElement.innerHTML = `
            <span class="author">You:</span>
            <span class="message">${message}</span>
        `;
        
        chatMessages.appendChild(messageElement);
        chatMessages.scrollTop = chatMessages.scrollHeight;

        // Simulate team response
        setTimeout(() => {
            this.simulateTeamResponse(message);
        }, 1000 + Math.random() * 2000);
    }

    simulateTeamResponse(userMessage) {
        const responses = [
            "I'll take a look at that component now.",
            "Good point! I noticed the same issue.",
            "Can you share the branch name? I'll pull the latest changes.",
            "The AI analysis seems to agree with your assessment.",
            "I've added some comments on the security aspects."
        ];

        const randomMember = this.teamMembers
            .filter(m => m.status === 'online' && m.name !== 'Anurag')
            [Math.floor(Math.random() * 2)];

        if (randomMember) {
            const chatMessages = document.getElementById('chatMessages');
            const responseElement = document.createElement('div');
            responseElement.className = 'chat-message';
            responseElement.innerHTML = `
                <span class="author">${randomMember.name}:</span>
                <span class="message">${responses[Math.floor(Math.random() * responses.length)]}</span>
            `;
            
            chatMessages.appendChild(responseElement);
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }
    }

    startAIAnalysis() {
        console.log('Starting AI analysis...');
        
        // Simulate progressive AI analysis
        const analysisSteps = [
            { type: 'security', value: 'Scanning for vulnerabilities...' },
            { type: 'performance', value: 'Analyzing performance patterns...' },
            { type: 'quality', value: 'Evaluating code quality...' },
            { type: 'best-practices', value: 'Checking best practices...' }
        ];

        analysisSteps.forEach((step, index) => {
            setTimeout(() => {
                this.updateAIAnalysis(step);
            }, 1000 + index * 1500);
        });
    }

    updateAIAnalysis(analysis) {
        console.log('AI Analysis Update:', analysis);
        
        // Update UI with analysis results
        this.aiAnalysis = { ...this.aiAnalysis, ...analysis };
        
        // In a real app, this would update specific analysis components
        this.socket.emit('analysisProgress', analysis);
    }

    updateTeamStatus(update) {
        const member = this.teamMembers.find(m => m.name === update.name);
        if (member) {
            member.status = update.status;
            this.renderTeamMembers();
        }
    }

    simulateRealTimeUpdates() {
        // Simulate real-time team status changes
        setInterval(() => {
            if (Math.random() > 0.7) {
                const randomMember = this.teamMembers[Math.floor(Math.random() * this.teamMembers.length)];
                const newStatus = randomMember.status === 'online' ? 'offline' : 'online';
                
                this.socket.emit('teamStatusChange', {
                    name: randomMember.name,
                    status: newStatus
                });
                
                this.updateTeamStatus({
                    name: randomMember.name,
                    status: newStatus
                });
            }
        }, 10000);

        // Simulate new comments from team members
        setInterval(() => {
            if (Math.random() > 0.8) {
                const teamComments = [
                    'Could we add error boundaries to this component?',
                    'The PropTypes definition looks solid. Good work!',
                    'Consider adding unit tests for the edge cases.',
                    'The component hierarchy seems well-organized.',
                    'Might want to add some JSDoc comments for documentation.'
                ];

                const randomMember = this.teamMembers
                    .filter(m => m.status === 'online' && m.name !== 'Anurag')
                    [Math.floor(Math.random() * 2)];

                if (randomMember) {
                    const comment = {
                        author: randomMember.name,
                        time: 'Just now',
                        text: teamComments[Math.floor(Math.random() * teamComments.length)]
                    };

                    this.socket.emit('teamComment', comment);
                    this.addComment(comment);
                }
            }
        }, 15000);
    }
}

// Initialize the dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new CodeReviewDashboard();
});

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeInUp {
        from {
            opacity: 0;
            transform: translateY(20px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    .keyword { color: #c678dd; }
    .type { color: #e5c07b; }
    .variable { color: #61afef; }
    .literal { color: #56b6c2; }
    .comment { color: #5c6370; font-style: italic; }
`;
document.head.appendChild(style);

// Export for potential module usage
window.CodeReviewDashboard = CodeReviewDashboard;