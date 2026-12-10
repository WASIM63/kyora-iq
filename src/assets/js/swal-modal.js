function showSwal() {
  const id = $(this).data('id');
  const name = $(this).data('name');
  const amount = $(this).data('amount');
  Swal.fire({
    title: 'Confirm Payment',
    text: 'Do you want to pay $' + amount + ' to ' + name + '?',
    icon: 'info',
    showCancelButton: true,
    confirmButtonText: 'Yes, Process Payment',
    customClass: {
      confirmButton: 'btn btn-success me-2',
      cancelButton: 'btn btn-danger',
    },
    cancelButtonText: 'Cancel',
    showLoaderOnConfirm: true,
    preConfirm: () => {
      fetch(`/admin/users/${id}/pay-consultant`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': getCsrfToken(),
          Accept: 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({ amount }),
      })
        .then((response) => response.json())
        .then((data) => {
          if (!data.success || data.error) {
            throw new Error(data.message || 'Failed to process payment');
          }
          swal.fire({
            title: 'Success!',
            text: `Successfully paid $${amount} to ${name}`,
            icon: 'success',
            confirmButtonText: 'OK',
            customClass: {
              confirmButton: 'btn btn-success me-2',
              cancelButton: 'btn btn-danger',
            },
          });
          $('#consultant-table').DataTable().ajax.reload();
        })
        .catch((error) => {
          swal.fire({
            title: 'Error!',
            text: `Failed to pay ${name}: ${error.message}`,
            icon: 'error',
            confirmButtonText: 'OK',
            customClass: {
              confirmButton: 'btn btn-success me-2',
              cancelButton: 'btn btn-danger',
            },
          });
        });
    },
  });
}
