document.querySelectorAll('.review-image').forEach((image) => {
  image.addEventListener('click', (event) => {
    const bounds = image.getBoundingClientRect();
    const x = Math.floor((event.clientX - bounds.left) * image.naturalWidth / bounds.width);
    const y = Math.floor((event.clientY - bounds.top) * image.naturalHeight / bounds.height);
    image.parentElement.querySelector('output').textContent = '[' + x + ', ' + y + ']';
  });
});
