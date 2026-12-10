$(document).ready(function () {
  const query = new URLSearchParams(window.location.search);
  $('#platform-config-table').DataTable({
    processing: true,
    serverSide: true,
    responsive: true,
    ajax: {
      url: '/admin/platform-configs?' + query.toString(),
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
          columns: [1, 2],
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
      { data: 'key', defaultContent: '-', orderable: true, title: 'Key' },
      {
        data: 'value',
        defaultContent: '-',
        orderable: true,
        title: 'Value',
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
        <a href="javascript:void(0);" title="Edit Value" type="button" class="link-success fs-15 edit-value-btn" data-id="${row?.id}" data-key="${row.key}" data-value="${row.value || ''}"><i class="ri-edit-2-line"></i></a>

              </a>
                </div>
      </div>
          `;
        },
      },
    ],
  });

  $(document).on('click', '.edit-value-btn', async function () {
    const id = $(this).data('id');
    const key = $(this).data('key');
    const value = $(this).data('value');

    const result = await Swal.fire({
      title: `Edit Value for ${key}`,
      input: 'number',
      inputValue: value,
      showCancelButton: true,
      confirmButtonText: 'Update',
      showLoaderOnConfirm: true,
      allowOutsideClick: () => !Swal.isLoading(),
      showCloseButton: true,
      buttonsStyling: false,
      customClass: {
        confirmButton: 'btn btn-primary w-xs me-2',
        cancelButton: 'btn btn-danger w-xs',
      },
      preConfirm: async (newValue) => {
        try {
          const response = await fetch(`/admin/platform-configs/${id}`, {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
              'X-Requested-With': 'XMLHttpRequest',
              'X-CSRF-Token': getCsrfToken(),
            },
            body: JSON.stringify({ value: newValue }),
          });

          const data = await response.json();

          if (!response.ok || !data.success) {
            Swal.showValidationMessage(
              data.message || 'Failed to update value.',
            );
            return false; 
          }

          return data;
        } catch (error) {
          Swal.showValidationMessage(error.message || 'Something went wrong.');
          return false;
        }
      },
    });

    if (!result.isConfirmed) return;

    await Swal.fire({
      title: 'Success!',
      html: `Value for <strong>${key}</strong> updated successfully.`,
      icon: 'success',
      confirmButtonText: 'OK',
      buttonsStyling: false,
      customClass: {
        confirmButton: 'btn btn-success',
      },
    });

    $('#platform-config-table').DataTable().ajax.reload(null, false);
  });
});
