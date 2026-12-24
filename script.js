const form = document.querySelector('#form');
const preview = document.querySelector('#Preview');

form.addEventListener('click', updateForm);
const sections = {
    education: ["Degree", "Institution", "Year"],
    project: ["Project Name", "Description"],
    experience: ["Role", "Company", "Duration", "Description"]
};

//Creating new entries and updating the form 
function updateForm(e) {
    const button = e.target.closest('[data-add]');
    const section = button?.dataset.add;
    if (sections[section]) {
        const div = document.createElement('div');
        div.className = section;
        const fields = sections[section];
        fields.forEach(field => {
            const label = document.createElement('label');
            label.textContent = field + ': ';
            const input = document.createElement(field === "Description" ? 'textarea' : 'input');
            if (field !== "Description") input.type = 'text'; 
            input.name = field.toLowerCase();
            label.appendChild(input);
            div.appendChild(label);
        });
        const removeButton = document.createElement('button');
        removeButton.textContent = 'Remove';
        removeButton.type = 'button';
        removeButton.addEventListener('click', () => {
            div.remove();
            updatePreview();
        });
        div.appendChild(removeButton);
        button.insertAdjacentElement('beforebegin', div);
    }
}

//Updating the preview
function putElement(tag, text) {
    const element = document.createElement(tag);
    element.textContent = text;
    preview.appendChild(element);
}

function value(id) {
    return document.getElementById(id).value.trim();
}

function updatePreview() {
    preview.replaceChildren();
    putElement('h2',value('name'));
    putElement('p', [value('email'), value('phone'), value('address')].filter(Boolean).join(' | '));
    const skills = value('skills');
    if (skills) {
        putElement('h3', 'Skills');
        putElement('p', skills);
    }
    for (const type in sections) {
        const entries = [...form.getElementsByClassName(type)]
            .map(entry => [...entry.querySelectorAll('input, textarea')].map(i => i.value))
            .filter(values => values.some(v => v.trim()));
        if (!entries.length) {
            continue;
        }
        putElement('h3', type[0].toUpperCase() + type.slice(1));
        entries.forEach(entry =>
            entry.forEach((text, i) => {
                if (text.trim()) putElement(i === 0 ? 'h4' : 'p', text);
            })
        );
    }
}

form.addEventListener('input', updatePreview);

//Updating the template
const template = document.querySelectorAll('[data-template]');
template.forEach(button =>
    button.addEventListener('click', () => {
        preview.className = button.dataset.template;
    }
    )
)

//Updating the accent and font
document.querySelector('#accent').addEventListener('input', e => {
    preview.style.setProperty('--accent', e.target.value)
})
document.querySelector('#font').addEventListener('change', e => {
    preview.style.setProperty('--font', e.target.value);
});

//Using LocalStorage to store and save data
const storageKey = 'resumeData';
const fieldIds = ['name', 'email', 'phone', 'address', 'skills'];

function saveData() {
    const data = {
        fields: {},
        entries: {},
        template: preview.className,
        accent: preview.style.getPropertyValue('--accent'),
        font: preview.style.getPropertyValue('--font')
    };

    fieldIds.forEach(id => {
        data.fields[id] = document.getElementById(id).value;
    });
    for(const type in sections){
        data.entries[type] = [...form.getElementsByClassName(type)]
            .map(entry => [...entry.querySelectorAll('input,textarea')].map(i => i.value));
    }

    localStorage.setItem(storageKey, JSON.stringify(data));
}

function loadData() {
    const data = JSON.parse(localStorage.getItem(storageKey));
    if (!data) return;

    fieldIds.forEach(id => {
        document.getElementById(id).value = data.fields[id];
    });
    for (const type in data.entries) {
        data.entries[type].forEach(values => {
            document.querySelector(`[data-add="${type}"]`).click();
            const entries = [...form.getElementsByClassName(type)];
            const newEntry = entries[entries.length - 1];
            newEntry.querySelectorAll('input,textarea').forEach((input, i) => input.value = values[i]);
        })
    }

    preview.className = data.template;

    if(data.accent){
        preview.style.setProperty('--accent',data.accent);
        document.querySelector('#accent').value = data.accent;
    }
    if(data.font){
        preview.style.setProperty('--font',data.font);
        document.querySelector('#font').value = data.font;
    }

    updatePreview();
}

document.querySelector('#resetBtn').addEventListener('click',() =>{
    if(!confirm('Clear the resume data?')) return;
    localStorage.removeItem(storageKey);
    form.replaceChildren(); 
    location.reload();
})

loadData();

['input','change','click'].forEach(eventName => form.addEventListener(eventName,saveData));