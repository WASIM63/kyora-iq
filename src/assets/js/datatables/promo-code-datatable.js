$(document).ready(function () {
  const query = new URLSearchParams(window.location.search);
  $('#promo-code-table').DataTable({
    processing: true,
    serverSide: true,
    responsive: true,
    ajax: {
      url: '/admin/promo-codes?' + query.toString(),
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
    dom: '<"row mb-3"<"col-sm-4 text-start"l><"col-sm-4 text-end"f><"col-sm-4 text-end"B>>rtip',
    buttons: [
      {
        extend: 'csvHtml5',
        text: 'Export CSV',
        className: 'btn btn-light border',
        exportOptions: {
          columns: [1, 2, 3, 4, 5, 6, 7], //skip Sr.No and Actions columns
        },
      },
    ],
    pagelength: 10,
    lengthMenu: [10, 25, 50, 100],
    columns: [
      {
        title: 'Sr. No.',
        orderable: false,
        data: null,
        render: (data, type, row, meta) =>
          meta.row + meta.settings._iDisplayStart + 1,
      },
      { data: 'code', defaultContent: '-', orderable: true, title: 'Code' },
      {
        data: 'discountPercentage',
        defaultContent: '-',
        orderable: true,
        title: 'Discount (%)',
      },
      {
        data: 'maxUse',
        defaultContent: '-',
        orderable: true,
        title: 'Max Use',
      },
      {
        data: 'expiresAt',
        defaultContent: '-',
        orderable: true,
        title: 'Expires At',
        render: function (data, type, row) {
          if (data) {
            const date = new Date(data);
            return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
          }
        },
      },
      {
        data: 'type',
        defaultContent: '-',
        orderable: true,
        title: 'Type',
        render: function (data, type, row) {
          const className =
            data === 'user_specific' ? 'badge bg-info' : 'badge bg-primary';
          const displayText =
            data === 'user_specific' ? 'User Specific' : 'General';
          return `<span class="${className}">${displayText}</span>`;
        },
      },
      {
        data: 'user.name',
        defaultContent: '-',
        orderable: true,
        title: 'User',
        render: function (data, type, row) {
          return `<a href="/admin/users/clients?search=${row.userId}" class="text-decoration-none" onMouseOver="this.style.textDecoration='underline'" onMouseOut="this.style.textDecoration='none'">${data || '-'}</a>`;
        },
      },
      {
        data: 'isActive',
        defaultContent: '-',
        orderable: true,
        title: 'Is Active',
        render: function (data, type, row) {
          const statusClass = data ? 'badge bg-success' : 'badge bg-danger';
          const statusText = data ? 'Active' : 'Inactive';
          return `<span class="${statusClass}">${statusText}</span>`;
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
        <a href="javascript:void(0);" 
        title="Edit"
   type="button"
   class="link-success fs-15 edit-discount-btn"
   data-id="${row.id}"
   data-code="${row.code}"
   data-discountpercentage="${row.discountPercentage || ''}"
   data-maxuse="${row.maxUse || ''}"
   data-expiresat="${row.expiresAt || ''}">
    <i class="ri-edit-2-line"></i>
</a>
               ${row.type !== 'user_specific' ? `<a href="javascript:void(0);" title="${row?.isActive === true ? 'Deactivate' : 'Activate'}" type="button" class="link-${row?.isActive === true ? 'danger' : 'success'} fs-15 active-promo-btn" data-id=${row.id} data-code="${row.code}" data-isActive="${row?.isActive}" ><i class="ri-forbid-2-line"></i></a>` : ''}
                </div>
      </div>
          `;
        },
      },
    ],
  });

  $(document).on('click', '.active-promo-btn', function (event) {
    const button = event.target.closest('.active-promo-btn');

    if (!button) return;

    const id = button.dataset.id;
    const code = button.dataset.code;
    const isActive = button.dataset.isActive === 'true';

    fetch(`/admin/promo-codes/${id}/active`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-Token': getCsrfToken(),
        Accept: 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      },
    })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || 'Something went wrong');
        }
        return data;
      })
      .then((data) => {
        if (!data.success) {
          throw new Error(data.message || 'Something went wrong');
        }
        Swal.fire({
          icon: 'success',
          title: 'Success!',
          html: `
        <strong>${code}</strong> has been
        ${
          isActive
            ? '<span class="text-danger fw-bold">deactivated</span>'
            : '<span class="text-success fw-bold">activated</span>'
        }
        successfully.
      `,
        });

        $('#promo-code-table').DataTable().ajax.reload(null, false);
      })
      .catch((error) => {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.message,
        });
      });
  });

  $(document).on('click', '.edit-discount-btn', function () {
    const id = $(this).data('id');
    const code = $(this).data('code');
    const discountPercentage = $(this).data('discountpercentage');
    const maxUse = $(this).data('maxuse');
    const expiresAt = $(this).data('expiresat'); // e.g. 2026-12-31

    const today = new Date().toISOString().split('T')[0];

    Swal.fire({
      title: `Edit Promo Code: ${code}`,
      html: `
      <div class="mb-3 text-start">
        <label class="form-label">Discount Percentage (%)</label>
        <input
          id="swal-discount"
          type="number"
          min="1"
          max="100"
          class="form-control"
          value="${discountPercentage ?? ''}"
        >
      </div>

      <div class="mb-3 text-start">
        <label class="form-label">Max Use</label>
        <input
          id="swal-max-use"
          type="number"
          min="1"
          class="form-control"
          value="${maxUse ?? ''}"
        >
      </div>

      <div class="mb-3 text-start">
        <label class="form-label">Expires At</label>
        <input
          id="swal-expires-at"
          type="date"
          class="form-control"
          min="${today}"
          value="${expiresAt ? expiresAt.split('T')[0] : ''}"
        >
      </div>
    `,
      showCancelButton: true,
      confirmButtonText: 'Update',
      showLoaderOnConfirm: true,
      customClass: {
        confirmButton: 'btn btn-primary w-xs me-2',
        cancelButton: 'btn btn-danger w-xs',
      },
      buttonsStyling: false,
      showCloseButton: true,
      allowOutsideClick: () => !Swal.isLoading(),

      preConfirm: async () => {
        const discountPercentage = Number($('#swal-discount').val());
        const maxUse = Number($('#swal-max-use').val());
        const expiresAt = $('#swal-expires-at').val();

        if (
          Number.isNaN(discountPercentage) ||
          discountPercentage <= 0 ||
          discountPercentage > 100
        ) {
          Swal.showValidationMessage(
            'Discount percentage must be between 1 and 100.',
          );
          return false;
        }

        if (Number.isNaN(maxUse) || maxUse <= 0) {
          Swal.showValidationMessage('Max Use must be greater than 0.');
          return false;
        }

        if (expiresAt && expiresAt < today) {
          Swal.showValidationMessage('Expiry date cannot be in the past.');
          return false;
        }

        try {
          const response = await fetch(`/admin/promo-codes/${id}`, {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
              'X-CSRF-Token': getCsrfToken(),
              Accept: 'application/json',
              'X-Requested-With': 'XMLHttpRequest',
            },
            body: JSON.stringify({
              discountPercentage,
              maxUse,
              expiresAt: expiresAt || null,
            }),
          });

          if (!response.ok) {
            const body = await response.json().catch(() => ({}));
            throw new Error(body.message || 'Update failed');
          }

          return response.json();
        } catch (error) {
          Swal.showValidationMessage(error.message);
        }
      },
    }).then((result) => {
      if (!result.isConfirmed) return;

      Swal.fire({
        title: 'Success!',
        text: `Promo code "${code}" updated successfully.`,
        icon: 'success',
        customClass: {
          confirmButton: 'btn btn-success',
        },
      });

      $('#promo-code-table').DataTable().ajax.reload(null, false);
    });
  });
});
