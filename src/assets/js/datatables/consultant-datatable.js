$(document).ready(function () {
  const query = new URLSearchParams(window.location.search).toString();

  $('#consultant-table').DataTable({
    processing: true,
    serverSide: true,
    responsive: true,
    dom: '<"row mb-3"<"col-sm-4 text-start"l><"col-sm-4 text-end"f><"col-sm-4 text-end"B>>rtip',
    buttons: [
      {
        extend: 'csv',
        text: 'Export CSV',
        className: 'btn btn-light border',
        exportOptions: {
          columns: [1, 2, 3, 4, 5, 6], //skip Sr.No and Actions columns
        },
      },
    ],
    ajax: {
      url: '/admin/users/consultants?' + query,
      type: 'GET',
      data: function (d) {
        d.page = Math.floor(d.start / d.length) + 1;
        d.limit = d.length;
        d.draw = d.draw;

        if (d.search && d.search.value) {
          d.search = d.search.value;
        } else {
          delete d.search;
        }

        if (d.order && d.order.length > 0) {
          const columnIndex = d.order[0].column;
          const columnData = d.columns[columnIndex].data;

          const dir = d.order[0].dir.toUpperCase();

          if (columnData) {
            d.sortBy = `${columnData}:${dir}`;
          }
        }
      },
      dataSrc: function (json) {
        return json.data ? json.data : [];
      },
    },
    columns: [
      {
        title: 'Sr. No.',
        orderable: false,
        data: null,
        render: (data, type, row, meta) =>
          meta.row + meta.settings._iDisplayStart + 1,
      },
      { data: 'name', defaultContent: '-', orderable: true, title: 'Name' },
      { data: 'email', defaultContent: '-', orderable: true, title: 'Email' },
      {
        data: 'consultant.categories',
        orderable: false,
        title: 'Categories',
        render: function (data) {
          if (!Array.isArray(data) || data.length === 0) {
            return '-';
          }
          return data.map((e) => e.name).join(', ');
        },
      },
      {
        title: 'Wallet Amount',
        data: 'consultant.walletAmount',
        orderable: true,
        defaultContent: '-',
        render: function (data) {
          if (!data) return '-';
          return `$${data}`;
        },
      },
      {
        title: 'Hourly Rate',
        data: 'consultant.rate',
        orderable: true,
        defaultContent: '-',
        render: function (data) {
          if (!data) return '-';
          return `$${data}/h`;
        },
      },
      {
        title: 'Status',
        data: 'consultant.status',
        orderable: true,
        render: function (data) {
          const status = data || 'pending';

          const statusClass = {
            pending: 'warning',
            approved: 'success',
            rejected: 'danger',
            in_review: 'info',
          };

          return `<span class="badge rounded-pill bg-${statusClass[status] || 'secondary'}-subtle text-${statusClass[status] || 'secondary'}">${status.toUpperCase()}</span>`;
        },
      },
      {
        title: 'Pay Consultant',
        data: 'consultant.walletAmount',
        orderable: true,
        render: function (data, type, row) {
          const amount = data || 0;
          const disabled = amount <= 0 ? 'disabled' : '';
          return `
            <button type="button"
                    class="btn btn-soft-success btn-sm pay-btn"
                    data-id="${row?.consultant?.id}"
                    data-name="${row.name}"
                    data-amount="${amount}"
                    ${disabled}>
                <i class="bx bx-dollar align-bottom me-1"></i> Pay $${amount}
            </button>
          `;
        },
      },
      {
        title: 'Actions',
        data: null,
        orderable: false,
        searchable: false,
        render: function (data, type, row) {
          return `
            <div >
        <div class="hstack gap-3 flex-wrap">
        <a href="/admin/users/consultants/${row?.consultant?.id}" title="View Details" class="link-primary fs-15"><i class="ri-eye-line"></i></a>
        <a href="javascript:void(0);" title="Update Rate" type="button" class="link-success fs-15 update-rate-btn" data-id="${row?.consultant?.id}" data-name="${row.name}" data-rate="${row.consultant?.rate || ''}"><i class="ri-edit-2-line"></i></a>
        <a href="javascript:void(0);" title="${row?.status === 'blocked' ? 'Unblock' : 'Block'} User" type="button" class="link-${row?.status === 'blocked' ? 'success' : 'danger'} fs-15 block-user-btn" data-id=${row?.id} data-name="${row.name}" data-status="${row?.status}" data-is-consultant="true"><i class="ri-forbid-2-line"></i></a>
                </div>
      </div>
          `;
        },
      },
    ],
  });

  $(document).on('click', '.pay-btn', function () {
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
            console.error('Error:', error);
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
  });

  $(document).on('click', '.update-rate-btn', function () {
    const id = $(this).data('id');
    const name = $(this).data('name') || 'consultant';
    const currentRate = $(this).data('rate');

    Swal.fire({
      title: 'Update Consultant Rate',
      input: 'number',
      inputLabel: 'New Rate',
      inputPlaceholder: 'Enter new rate',
      inputValue: currentRate || '',
      showCancelButton: true,
      confirmButtonText: 'Submit',
      showLoaderOnConfirm: true,
      customClass: {
        confirmButton: 'btn btn-primary w-xs me-2',
        cancelButton: 'btn btn-danger w-xs',
      },
      buttonsStyling: false,
      showCloseButton: true,
      preConfirm: async () => {
        const rate = Number(Swal.getInput().value);

        if (!rate || Number.isNaN(rate) || rate <= 0) {
          Swal.showValidationMessage('Please enter a valid rate');
          return false;
        }

        const response = await fetch(`/admin/users/consultants/${id}/rate`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'X-CSRF-Token': getCsrfToken(),
            Accept: 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
          },
          body: JSON.stringify({ rate }),
        })
          .then((result) => result.json())
          .then((data) => {
            if (!data.success || data.error) {
              throw new Error(data.message || 'Failed to update rate');
            }
            Swal.fire({
              title: 'Success!',
              text: 'Rate updated successfully',
              icon: 'success',
              confirmButtonText: 'OK',
              customClass: {
                confirmButton: 'btn btn-success me-2',
              },
            });
            $('#consultant-table').DataTable().ajax.reload(null, false);
          })
          .catch((error) => {
            Swal.fire({
              title: 'Error!',
              text: `Failed to update rate for ${name}: ${error.message}`,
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
  });
});
