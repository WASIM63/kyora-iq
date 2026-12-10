document.addEventListener('click', function (event) {
  const button = event.target.closest('.block-user-btn');

  if (!button) return;

  const id = button.dataset.id;
  const name = button.dataset.name;
  const status = button.dataset.status;
  const isConsultant = button.dataset.isConsultant === 'true';

  fetch(`/admin/users/${id}/block`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
      'X-CSRF-Token': getCsrfToken(),
    },
  })
    .then((result) => result.json())
    .then((data) => {
      if (data.success === false || !data.success || data.error) {
        console.error('Error:', data || 'Unknown error');
        throw new Error(data.message || 'Failed to block/unblock user');
      }

      Swal.fire({
        icon: 'success',
        title: 'Success!',
        html: `
    ${isConsultant ? 'Consultant' : 'User'} <strong>${name}</strong> has been
    ${
      status === 'blocked'
        ? '<span class="text-success fw-bold">unblocked</span>'
        : '<span class="text-danger fw-bold">blocked</span>'
    }
    successfully.
  `,
      });

      if (window.jQuery && window.jQuery.fn.DataTable) {
        const table = window
          .jQuery(`#${isConsultant ? 'consultant' : 'client'}-table`)
          .DataTable();
        if (table) {
          table.ajax.reload(null, false);
        }
      }
    })
    .catch((error) => {
      console.error('Error:', error);
      Swal.fire({
        title: 'Error!',
        text: `Failed to block ${isConsultant ? 'consultant' : 'user'} ${name}: ${error.message}`,
        icon: 'error',
        confirmButtonText: 'OK',
        customClass: {
          confirmButton: 'btn btn-success me-2',
          cancelButton: 'btn btn-danger',
        },
      });
    });
});
