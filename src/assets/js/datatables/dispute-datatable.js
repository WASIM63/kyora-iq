$(document).ready(function () {
  const query = new URLSearchParams(window.location.search).toString();
  $('#dispute-table').DataTable({
    processing: true,
    serverSide: true,
    responsive: true,
    ajax: {
      url: '/admin/disputes?' + query,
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
          columns: [1, 2, 3, 4, 5, 6], //skip Sr.No and Actions columns
          rows: function (idx, data, node) {
            return data.description;
          },
        },
      },
    ],

    pagelength: 10,
    lengthMenu: [10, 25, 50, 100],
    columns: [
      {
        orderable: false,
        data: null,
        render: (data, type, row, meta) =>
          meta.row + meta.settings._iDisplayStart + 1,
      },
      {
        data: 'booking.user.name',
        defaultContent: '-',
        orderable: true,
        title: 'Name',
      },
      {
        data: 'booking.user.email',
        defaultContent: '-',
        orderable: true,
        title: 'Email',
      },
      {
        data: 'booking.bookingId',
        defaultContent: '-',
        orderable: true,
        title: 'Booking ID',
      },
      {
        data: 'booking.category.name',
        defaultContent: '-',
        orderable: true,
        title: 'Category',
      },
      {
        data: 'description',
        defaultContent: '-',
        orderable: true,
        title: 'Subject',
        render: function (data, type, row) {
          return data.length > 100 ? data.substring(0, 100) + '...' : data;
        },
      },
      {
        data: 'status',
        orderable: true,
        render: function (data) {
          const status = data || 'pending';

          const statusClass = {
            approved: 'success',
            under_review: 'warning',
            rejected: 'danger',
            open: 'info',
          };

          return `<span class="badge rounded-pill bg-${statusClass[status] || 'secondary'}-subtle text-${statusClass[status] || 'secondary'}">${status.toUpperCase()}</span>`;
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
        <a href="/admin/disputes/${row.id}" title="View Details" class="link-primary fs-15"><i class="ri-eye-line"></i></a>
                </div>
  
          `;
        },
      },
    ],
  });
});
