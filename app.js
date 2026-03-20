const notesList = document.getElementById('notes');
const addNoteBtn = document.getElementById('addNote');
const noteTitleInput = document.getElementById('noteTitle');
const noteContentInput = document.getElementById('noteContent');
const previewDiv = document.getElementById('preview');
const saveNoteBtn = document.getElementById('saveNote');
const searchInput = document.getElementById('searchNotes');
const noteColorInput = document.getElementById('noteColor');
const noteTagsInput = document.getElementById('noteTags');
const noteDateSpan = document.getElementById('noteDate');

const fontFamilySelect = document.getElementById('fontFamily');
const fontSizeSelect = document.getElementById('fontSize');
const boldToggleBtn = document.getElementById('boldToggle');
const starNoteBtn = document.getElementById('starNote');
const exportAllBtn = document.getElementById('exportAll');
const themeToggleBtn = document.getElementById('themeToggle');

let notes = JSON.parse(localStorage.getItem('myMarkdownNotes')) || [];
let currentNoteId = null;

if (localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark-theme');
    themeToggleBtn.innerHTML = '☀️ Світла тема';
}

themeToggleBtn.addEventListener('click', function() {
    document.body.classList.toggle('dark-theme');
    if (document.body.classList.contains('dark-theme')) {
        localStorage.setItem('theme', 'dark');
        themeToggleBtn.innerHTML = '☀️ Світла тема';
    } else {
        localStorage.setItem('theme', 'light');
        themeToggleBtn.innerHTML = '🌙 Темна тема';
    }
});

fontFamilySelect.addEventListener('change', function() {
    noteContentInput.style.fontFamily = this.value;
    previewDiv.style.fontFamily = this.value;
});

fontSizeSelect.addEventListener('change', function() {
    noteContentInput.style.fontSize = this.value;
    previewDiv.style.fontSize = this.value;
});

boldToggleBtn.addEventListener('click', function() {
    const start = noteContentInput.selectionStart;
    const end = noteContentInput.selectionEnd;
    const text = noteContentInput.value;
    const selectedText = text.substring(start, end);
    
    const newText = text.substring(0, start) + '**' + selectedText + '**' + text.substring(end);
    noteContentInput.value = newText;
    
    previewDiv.innerHTML = parseMarkdown(noteContentInput.value);
    noteContentInput.focus();
});

function parseMarkdown(text) {
    if (!text) return '<p style="color: #aaa;">Попередній перегляд...</p>';
    return text
        .replace(/^### (.*$)/gim, '<h3>$1</h3>')
        .replace(/^## (.*$)/gim, '<h2>$1</h2>')
        .replace(/^# (.*$)/gim, '<h1>$1</h1>')
        .replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/gim, '<em>$1</em>')
        .replace(/\[(.*?)\]\((.*?)\)/gim, '<a href="$2" target="_blank">$1</a>')
        .replace(/\n/gim, '<br>');
}

noteContentInput.addEventListener('input', function() {
    previewDiv.innerHTML = parseMarkdown(this.value);
});

saveNoteBtn.addEventListener('click', function() {
    const title = noteTitleInput.value.trim() || 'Без заголовка';
    const content = noteContentInput.value;
    const color = noteColorInput.value;
    const tags = noteTagsInput.value;
    const isStarred = starNoteBtn.style.backgroundColor === 'rgb(253, 250, 230)'; 

    if (content.trim() === '') {
        alert('Не можна зберегти порожню нотатку!');
        return;
    }

    const dateNow = new Date().toLocaleString();
    noteDateSpan.textContent = dateNow;

    if (currentNoteId) {
        const noteIndex = notes.findIndex(n => n.id === currentNoteId);
        if (noteIndex !== -1) {
            notes[noteIndex] = { ...notes[noteIndex], title, content, color, tags, date: dateNow, isStarred };
        }
    } else {
        const newNote = {
            id: Date.now().toString(), title, content, color, tags, date: dateNow, isStarred
        };
        notes.push(newNote);
        currentNoteId = newNote.id;
    }

    saveToLocalStorage();
    renderNotesList(searchInput.value);
    alert('Нотатку збережено! 💾');
});

function saveToLocalStorage() {
    localStorage.setItem('myMarkdownNotes', JSON.stringify(notes));
}

function renderNotesList(filterText = '') {
    notesList.innerHTML = ''; 

    const filteredNotes = notes.filter(note => 
        note.title.toLowerCase().includes(filterText.toLowerCase()) || 
        (note.tags && note.tags.toLowerCase().includes(filterText.toLowerCase()))
    );

    filteredNotes.sort((a, b) => (b.isStarred === true) - (a.isStarred === true));

    filteredNotes.forEach(note => {
        const li = document.createElement('li');
        li.style.padding = '12px';
        li.style.marginBottom = '8px';
        li.style.borderRadius = '8px';
        li.style.cursor = 'pointer';
        li.style.borderLeft = `6px solid ${note.color || '#4a90e2'}`;
        
        if (currentNoteId === note.id) li.classList.add('active-note');

        const starIcon = note.isStarred ? '⭐ ' : '';

        li.innerHTML = `
            <strong style="display:block; font-size:15px; margin-bottom:4px;">${starIcon}${note.title}</strong>
            <div style="font-size: 11px; color: #888;">${note.date}</div>
        `;

        li.addEventListener('click', () => loadNote(note.id));
        notesList.appendChild(li);
    });
}

function loadNote(id) {
    const note = notes.find(n => n.id === id);
    if (!note) return;

    currentNoteId = note.id;
    noteTitleInput.value = note.title;
    noteContentInput.value = note.content;
    noteColorInput.value = note.color || '#fff8b0';
    noteTagsInput.value = note.tags || '';
    noteDateSpan.textContent = note.date || '';
    
    if (note.isStarred) {
        starNoteBtn.style.backgroundColor = '#fdfae6';
        starNoteBtn.innerHTML = '⭐ Важливо';
    } else {
        starNoteBtn.style.backgroundColor = '';
        starNoteBtn.innerHTML = '☆ Важливо';
    }
    
    previewDiv.innerHTML = parseMarkdown(note.content);
    renderNotesList(searchInput.value);
}

addNoteBtn.addEventListener('click', function() {
    currentNoteId = null;
    noteTitleInput.value = '';
    noteContentInput.value = '';
    noteTagsInput.value = '';
    noteDateSpan.textContent = '';
    starNoteBtn.style.backgroundColor = '';
    starNoteBtn.innerHTML = '☆ Важливо';
    previewDiv.innerHTML = '<p style="color: #aaa;">Попередній перегляд...</p>';
    renderNotesList();
});

starNoteBtn.addEventListener('click', function() {
    if (this.style.backgroundColor === 'rgb(253, 250, 230)' || this.style.backgroundColor === '#fdfae6') {
        this.style.backgroundColor = '';
        this.innerHTML = '☆ Важливо';
    } else {
        this.style.backgroundColor = '#fdfae6';
        this.innerHTML = '⭐ Важливо';
    }
});

searchInput.addEventListener('input', () => renderNotesList(searchInput.value));

document.getElementById('clearAll').addEventListener('click', function() {
    if (confirm('Видалити ВСІ нотатки? Цю дію неможливо скасувати!')) {
        notes = [];
        currentNoteId = null;
        saveToLocalStorage();
        addNoteBtn.click();
    }
});

document.getElementById('copyNote').addEventListener('click', function() {
    noteContentInput.select();
    document.execCommand('copy');
    alert('Текст скопійовано! 📋');
});

exportAllBtn.addEventListener('click', function() {
    if (notes.length === 0) {
        alert('Немає нотаток для експорту!');
        return;
    }
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(notes, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "my_notes_backup.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
});

renderNotesList();
if (notes.length > 0) loadNote(notes[0].id);