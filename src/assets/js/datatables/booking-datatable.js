$(document).ready(function () {
  const query = new URLSearchParams(window.location.search);
  $('#booking-table').DataTable({
    processing: true,
    serverSide: true,
    responsive: true,
    ajax: {
      url: '/admin/bookings?' + query.toString(),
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

          if (columnIndex == 6) {
            d.sortBy = `payment.createdAt:${dir}` ?? `createdAt:${dir}`;
          } else if (columnData) {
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
          columns: [1, 2, 3, 4, 5, 6, 7], //skip Sr.No and Actions columns
        },
      },
    ],
    columns: [
      {
        orderable: false,
        data: null,
        render: (data, type, row, meta) =>
          meta.row + meta.settings._iDisplayStart + 1,
      },
      { data: 'bookingId', defaultContent: '-', orderable: true },
      { data: 'user.name', defaultContent: '-', orderable: true },
      { data: 'consultant.user.name', defaultContent: '-', orderable: true },
      {
        data: 'status',
        orderable: true,
        render: function (data) {
          const status = data || 'pending';

          const statusClass = {
            pending: 'warning',
            confirmed: 'success',
            active: 'info',
            completed: 'secondary',
            canceled: 'danger',
          };

          return `<span class="badge rounded-pill bg-${statusClass[status] || 'secondary'}-subtle text-${statusClass[status] || 'secondary'}">${status.toUpperCase()}</span>`;
        },
      },
      {
        data: 'category.name',
        orderable: true,
        defaultContent: '-',
      },
      {
        data: null,
        orderable: true,
        defaultContent: '-',
        render: function (data, type, row) {
          const date = row.payment?.createdAt || row.createdAt;

          if (!date) return '-';

          return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          });
        },
      },
      {
        data: 'payment.amount',
        orderable: true,
        defaultContent: '-',
        render: function (data) {
          if (!data) return '-';
          return `$${data.toFixed(2)}`;
        },
      },
      {
        title: 'Actions',
        data: null,
        orderable: false,
        searchable: false,
        render: function (data, type, row) {
          return `
        <div class="hstack gap-3 flex-wrap">
        <a href="/admin/bookings/${row.bookingUId}" title="View Details" class="link-primary fs-15"><i class="ri-eye-line"></i></a>
        </div>
          `;
        },
      },
    ],
  });

  //   $(document).on('click', '.pay-btn', function () {
  //     const id = $(this).data('id');
  //     const name = $(this).data('name');
  //     const amount = $(this).data('amount');
  //     Swal.fire({
  //       title: 'Confirm Payment',
  //       text: 'Do you want to pay $' + amount + ' to ' + name + '?',
  //       icon: 'info',
  //       showCancelButton: true,
  //       confirmButtonText: 'Yes, Process Payment',
  //       customClass: {
  //         confirmButton: 'btn btn-success me-2',
  //         cancelButton: 'btn btn-danger',
  //       },
  //       cancelButtonText: 'Cancel',
  //       showLoaderOnConfirm: true,
  //       preConfirm: () => {
  //         fetch(`/admin/users/${id}/pay-consultant`, {
  //           method: 'POST',
  //           headers: {
  //             'Content-Type': 'application/json',
  //           },
  //           body: JSON.stringify({ amount }),
  //         })
  //           .then((response) => response.json())
  //           .then((data) => {
  //             swal.fire({
  //               title: 'Success!',
  //               text: `Successfully paid $${amount} to ${name}`,
  //               icon: 'success',
  //               confirmButtonText: 'OK',
  //               customClass: {
  //                 confirmButton: 'btn btn-success me-2',
  //                 cancelButton: 'btn btn-danger',
  //               },
  //             });
  //             $('#consultant-table').DataTable().ajax.reload();
  //           })
  //           .catch((error) => {
  //             console.error('Error:', error);
  //             swal.fire({
  //               title: 'Error!',
  //               text: `Failed to pay ${name}: ${error.message}`,
  //               icon: 'error',
  //               confirmButtonText: 'OK',
  //               customClass: {
  //                 confirmButton: 'btn btn-success me-2',
  //                 cancelButton: 'btn btn-danger',
  //               },
  //             });
  //           });
  //       },
  //     });
  //   });

  //   $(document).on('click', '.edit-rate-btn', function () {
  //     const id = $(this).data('id');
  //     const name = $(this).data('name');
  //     const rate = $(this).data('rate');
  //     // TODO: open edit-rate modal / call update API
  //   });
});
