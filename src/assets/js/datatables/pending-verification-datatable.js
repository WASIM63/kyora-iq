$(document).ready(function () {
  const query = new URLSearchParams(window.location.search);
  $('#pending-verification-table').DataTable({
    processing: true,
    serverSide: true,
    responsive: true,
    ajax: {
      url: '/admin/users/pending-verifications?' + query.toString(),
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
        extend: 'csv',
        text: 'Export CSV',
        className: 'btn btn-light border',
        exportOptions: {
          columns: [1, 2, 3, 4],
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
        data: 'consultant.services',
        orderable: false,
        render: function (data) {
          if (!Array.isArray(data) || data.length === 0) {
            return '-';
          }
          return (
            data
              .map((e) => e)
              .join(', ')
              .slice(0, 50) + (data.length > 50 ? '...' : '')
          );
        },
      },
      {
        data: null,
        orderable: false,
        render: function (data, type, row) {
          return `<button class="btn btn-warning btn-sm send-mail-btn" data-bs-toggle="modal" data-bs-target="#mailModal" data-id="${row?.consultant?.id}" data-email="${row.email}"><i class="ri-send-plane-fill"></i> Send Mail</button>`;
        },
      },
      {
        title: 'Actions',
        data: null,
        orderable: false,
        searchable: false,
        render: function (data, type, row) {
          return ` <div class="hstack gap-3 flex-wrap">
          <a href="/admin/users/pending-verifications/consultants/${row?.consultant?.id}" title="View Details" class="link-primary fs-15"><i class="ri-eye-line"></i></a>
        </div>`;
        },
      },
    ],
  });

  $(document).on('click', '.send-mail-btn', function () {
    const id = $(this).data('id');
    const email = $(this).data('email');
    $('#recipient-email').val(email);
    $('#emailForm').attr('action', `/admin/users/${id}/send-mail`);
  });

  $('#emailForm').on('submit', function (e) {
    e.preventDefault(); // stop native form submission

    const $form = $(this);
    const $sendBtn = $('#send-btn');
    const originalText = $sendBtn.text();

    $sendBtn.prop('disabled', true).text('Sending...');

    $.ajax({
      url: $form.attr('action'),
      type: 'POST',
      data: $form.serialize(),
      success: function (response) {
        $('#mailModal').modal('hide');
        $form.trigger('reset');

        Swal.fire({
          icon: 'success',
          title: 'Email Sent!',
          text: response.message || 'The email was sent successfully.',
          timer: 2000,
          showConfirmButton: false,
        });
      },
      error: function (xhr) {
        const message =
          xhr.responseJSON?.message ||
          'Something went wrong. Please try again.';

        Swal.fire({
          icon: 'error',
          title: 'Failed to send',
          text: message,
        });
      },
      complete: function () {
        $sendBtn.prop('disabled', false).text(originalText);
      },
    });
  });

  $(document).on('click', '.edit-rate-btn', function () {
    const id = $(this).data('id');
    const name = $(this).data('name');
    const rate = $(this).data('rate');
    // TODO: open edit-rate modal / call update API
  });
});
