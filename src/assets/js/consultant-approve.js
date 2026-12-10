document.addEventListener('click', function (e) {
  if (e.target.classList.contains('consultant-confirmation-btn')) {
    const button = e.target.closest('.consultant-confirmation-btn');
    console.log('Button clicked:', button); // Debugging line
    if (!button) return;

    const action = button.dataset.action;
    const id = button.dataset.id;
    const name = button.dataset.name;
    const path = button.dataset.path;

    Swal.fire({
      title: 'Are you sure?',
      text: `You are about to ${action} this consultant.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: `Yes, ${action} it!`,
    }).then((result) => {
      if (result.isConfirmed) {
        fetch(
          `/admin/users/pending-verifications/consultants/${id}/${action}`,
          {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
              'X-CSRF-Token': getCsrfToken(),
              Accept: 'application/json',
              'X-Requested-With': 'XMLHttpRequest',
            },
          },
        )
          .then((response) => response.json())
          .then((data) => {
            if (data.success) {
              Swal.fire({
                title: 'Success!',
                html: `Consultant <strong>${name}</strong> has been <span class="text-${data.newStatus === 'approved' ? 'success' : 'danger'} fw-bold"> ${data.newStatus} </span>.`,
                icon: 'success',
              }).then(() => {
                window.location.href = `/admin/users/${path}`;
              });
            } else {
              Swal.fire(
                'Error!',
                data.message || 'An error occurred.',
                'error',
              );
            }
          })
          .catch((error) => {
            Swal.fire('Error!', error.message || 'An error occurred.', 'error');
          });
      }
    });
  }
});
