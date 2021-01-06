const cardButtons = document.querySelectorAll('.card button');
const modalInner = document.querySelector('.modal-inner');
const modalOuter = document.querySelector('.modal-outer');

function handleButtonClick(event) {
    const button = event.currentTarget;
    const card = button.closest('.card');

    // Grab the image src
    const imgSrc = card.querySelector('img').src;
    const desc = card.dataset.description;
    const name = card.querySelector('h2').textContent;

    // Populate the modal with the new info
    modalInner.innerHTML = `
        <img width="600" height="600" src="${imgSrc.replace('200', '600')} alt=${name}">
        <p>${desc}</p>
    `

    // Show the modal
    modalOuter.classList.add('open');
}

function closeModal() {
    modalOuter.classList.remove('open');

}

modalOuter.addEventListener('click', function(event) {
    const isOutside = !event.target.closest('.modal-inner');
    if (isOutside) {
        closeModal();
    }
})

window.addEventListener('keydown', (e) => {
    if(e.key === 'Escape') {
        closeModal();
    }
})
cardButtons.forEach(button => button.addEventListener('click', handleButtonClick));
