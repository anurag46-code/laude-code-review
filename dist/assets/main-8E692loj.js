(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))s(a);new MutationObserver(a=>{for(const n of a)if(n.type==="childList")for(const o of n.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&s(o)}).observe(document,{childList:!0,subtree:!0});function t(a){const n={};return a.integrity&&(n.integrity=a.integrity),a.referrerPolicy&&(n.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?n.credentials="include":a.crossOrigin==="anonymous"?n.credentials="omit":n.credentials="same-origin",n}function s(a){if(a.ep)return;a.ep=!0;const n=t(a);fetch(a.href,n)}})();class r{constructor(){this.socket=null,this.currentReview=null,this.teamMembers=[],this.aiAnalysis={},this.init()}async init(){await this.loadSampleData(),this.initSocket(),this.initCharts(),this.initEventListeners(),this.startAIAnalysis(),this.simulateRealTimeUpdates()}async loadSampleData(){this.renderCode(`import React from 'react';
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

export default Button;`),this.loadSampleComments(),this.loadTeamMembers(),this.loadAISuggestions()}renderCode(e){const t=document.getElementById("codeEditor"),s=e.split(`
`);t.innerHTML=s.map((a,n)=>{const o=n+1;let i=a.replace(/\b(import|from|const|let|var|function|return|if|else|for|while)\b/g,'<span class="keyword">$1</span>').replace(/\b(React|PropTypes)\b/g,'<span class="type">$1</span>').replace(/\b(Button|children|variant|size|disabled|onClick)\b/g,'<span class="variable">$1</span>').replace(/\b(true|false|null|undefined)\b/g,'<span class="literal">$1</span>').replace(/\/\/.*$/g,'<span class="comment">$&</span>');return`<div class="code-line" data-line="${o}">${i}</div>`}).join("")}loadSampleComments(){const e=[{author:"Sarah Chen",time:"2 hours ago",text:"Consider adding a loading state prop for async operations."},{author:"Mike Rodriguez",time:"1 hour ago",text:"The PropTypes could be more specific. Maybe use shape() for complex objects?"},{author:"AI Assistant",time:"30 minutes ago",text:"This component follows React best practices. Good separation of concerns."}];this.renderComments(e)}renderComments(e){const t=document.getElementById("commentsList");t.innerHTML=e.map(s=>`
            <div class="comment">
                <div class="comment-header">
                    <span class="comment-author">${s.author}</span>
                    <span class="comment-time">${s.time}</span>
                </div>
                <div class="comment-text">${s.text}</div>
            </div>
        `).join("")}loadTeamMembers(){this.teamMembers=[{name:"Anurag",role:"Team Lead",status:"online"},{name:"Sarah Chen",role:"Frontend Dev",status:"online"},{name:"Mike Rodriguez",role:"Backend Dev",status:"online"},{name:"Emma Wilson",role:"UX Designer",status:"offline"},{name:"David Kim",role:"DevOps",status:"offline"},{name:"Lisa Wang",role:"QA Engineer",status:"online"}],this.renderTeamMembers()}renderTeamMembers(){const e=document.getElementById("teamMembers");e.innerHTML=this.teamMembers.map(t=>`
            <div class="team-member">
                <div class="member-avatar">
                    ${t.name.charAt(0)}
                </div>
                <div class="member-info">
                    <div class="member-name">${t.name}</div>
                    <div class="member-role">${t.role}</div>
                </div>
                <div class="member-status ${t.status}"></div>
            </div>
        `).join("")}loadAISuggestions(){const e=["Consider using TypeScript instead of PropTypes for better type safety","Add aria-label for better accessibility","Implement forwardRef to support ref forwarding","Add storybook stories for component documentation","Consider extracting CSS classes to a separate stylesheet"],t=document.getElementById("aiSuggestions");t.innerHTML=e.map(s=>`<li>${s}</li>`).join("")}initSocket(){console.log("Initializing real-time socket connection..."),this.socket={on:(e,t)=>{console.log(`Socket listening for ${e}`),this.socketHandlers||(this.socketHandlers={}),this.socketHandlers[e]=t},emit:(e,t)=>{console.log(`Socket emitting ${e}:`,t),setTimeout(()=>{e==="newComment"&&this.socketHandlers.commentAdded&&this.socketHandlers.commentAdded({...t,author:t.author||"Team Member",time:"Just now"})},100)}},this.socket.on("commentAdded",e=>{this.addComment(e)}),this.socket.on("teamUpdate",e=>{this.updateTeamStatus(e)}),this.socket.on("analysisUpdate",e=>{this.updateAIAnalysis(e)})}initCharts(){const e=document.getElementById("reviewChart").getContext("2d");new Chart(e,{type:"line",data:{labels:["Mon","Tue","Wed","Thu","Fri","Sat","Sun"],datasets:[{label:"Reviews Completed",data:[12,19,15,22,18,8,14],borderColor:"#6366f1",backgroundColor:"rgba(99, 102, 241, 0.1)",tension:.4,fill:!0}]},options:{responsive:!0,plugins:{legend:{labels:{color:"#b0b0d0"}}},scales:{x:{grid:{color:"#2d2d4d"},ticks:{color:"#b0b0d0"}},y:{grid:{color:"#2d2d4d"},ticks:{color:"#b0b0d0"}}}}});const t=document.getElementById("qualityChart").getContext("2d");new Chart(t,{type:"doughnut",data:{labels:["Excellent","Good","Needs Work","Poor"],datasets:[{data:[45,30,15,10],backgroundColor:["#10b981","#3b82f6","#f59e0b","#ef4444"],borderWidth:0}]},options:{responsive:!0,plugins:{legend:{position:"bottom",labels:{color:"#b0b0d0",font:{size:12}}}}}})}initEventListeners(){const e=document.getElementById("commentInput");document.getElementById("addCommentBtn").addEventListener("click",()=>{this.addNewComment(e.value),e.value=""}),e.addEventListener("keypress",n=>{n.key==="Enter"&&!n.shiftKey&&(n.preventDefault(),this.addNewComment(e.value),e.value="")});const s=document.getElementById("chatInput");document.getElementById("sendChatBtn").addEventListener("click",()=>{this.sendChatMessage(s.value),s.value=""}),s.addEventListener("keypress",n=>{n.key==="Enter"&&(this.sendChatMessage(s.value),s.value="")}),document.querySelectorAll(".nav-link").forEach(n=>{n.addEventListener("click",o=>{o.preventDefault(),document.querySelectorAll(".nav-link").forEach(i=>i.classList.remove("active")),n.classList.add("active"),console.log("Navigating to:",n.getAttribute("href"))})})}addNewComment(e){if(!e.trim())return;const t={author:"You",time:"Just now",text:e};this.socket.emit("newComment",t),this.addComment(t)}addComment(e){const t=document.getElementById("commentsList"),s=document.createElement("div");s.className="comment",s.innerHTML=`
            <div class="comment-header">
                <span class="comment-author">${e.author}</span>
                <span class="comment-time">${e.time}</span>
            </div>
            <div class="comment-text">${e.text}</div>
        `,t.appendChild(s),t.scrollTop=t.scrollHeight,s.style.animation="fadeInUp 0.3s ease",setTimeout(()=>{s.style.animation=""},300)}sendChatMessage(e){if(!e.trim())return;const t=document.getElementById("chatMessages"),s=document.createElement("div");s.className="chat-message",s.innerHTML=`
            <span class="author">You:</span>
            <span class="message">${e}</span>
        `,t.appendChild(s),t.scrollTop=t.scrollHeight,setTimeout(()=>{this.simulateTeamResponse(e)},1e3+Math.random()*2e3)}simulateTeamResponse(e){const t=["I'll take a look at that component now.","Good point! I noticed the same issue.","Can you share the branch name? I'll pull the latest changes.","The AI analysis seems to agree with your assessment.","I've added some comments on the security aspects."],s=this.teamMembers.filter(a=>a.status==="online"&&a.name!=="Anurag")[Math.floor(Math.random()*2)];if(s){const a=document.getElementById("chatMessages"),n=document.createElement("div");n.className="chat-message",n.innerHTML=`
                <span class="author">${s.name}:</span>
                <span class="message">${t[Math.floor(Math.random()*t.length)]}</span>
            `,a.appendChild(n),a.scrollTop=a.scrollHeight}}startAIAnalysis(){console.log("Starting AI analysis..."),[{type:"security",value:"Scanning for vulnerabilities..."},{type:"performance",value:"Analyzing performance patterns..."},{type:"quality",value:"Evaluating code quality..."},{type:"best-practices",value:"Checking best practices..."}].forEach((t,s)=>{setTimeout(()=>{this.updateAIAnalysis(t)},1e3+s*1500)})}updateAIAnalysis(e){console.log("AI Analysis Update:",e),this.aiAnalysis={...this.aiAnalysis,...e},this.socket.emit("analysisProgress",e)}updateTeamStatus(e){const t=this.teamMembers.find(s=>s.name===e.name);t&&(t.status=e.status,this.renderTeamMembers())}simulateRealTimeUpdates(){setInterval(()=>{if(Math.random()>.7){const e=this.teamMembers[Math.floor(Math.random()*this.teamMembers.length)],t=e.status==="online"?"offline":"online";this.socket.emit("teamStatusChange",{name:e.name,status:t}),this.updateTeamStatus({name:e.name,status:t})}},1e4),setInterval(()=>{if(Math.random()>.8){const e=["Could we add error boundaries to this component?","The PropTypes definition looks solid. Good work!","Consider adding unit tests for the edge cases.","The component hierarchy seems well-organized.","Might want to add some JSDoc comments for documentation."],t=this.teamMembers.filter(s=>s.status==="online"&&s.name!=="Anurag")[Math.floor(Math.random()*2)];if(t){const s={author:t.name,time:"Just now",text:e[Math.floor(Math.random()*e.length)]};this.socket.emit("teamComment",s),this.addComment(s)}}},15e3)}}document.addEventListener("DOMContentLoaded",()=>{new r});const l=document.createElement("style");l.textContent=`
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
`;document.head.appendChild(l);window.CodeReviewDashboard=r;
