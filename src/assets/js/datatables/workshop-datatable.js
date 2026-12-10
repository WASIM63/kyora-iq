$(document).ready(function () {
  const query = new URLSearchParams(window.location.search).toString();
  $('#workshop-table').DataTable({
    processing: true,
    serverSide: true,
    responsive: true,
    ajax: {
      url: '/admin/workshops?' + query,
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
          columns: [1, 2, 3, 4, 5], //skip Sr.No and Actions columns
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
        data: 'topic',
        defaultContent: '-',
        orderable: true,
        title: 'Topic',
      },
      {
        data: 'scheduledAt',
        defaultContent: '-',
        orderable: true,
        title: 'Scheduled At',
        render: function (data, type, row) {
          const date = new Date(data);
          return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
          });
        },
      },
      {
        data: 'endAt',
        defaultContent: '-',
        orderable: true,
        title: 'End At',
        render: function (data, type, row) {
          const date = new Date(data);
          return date.toLocaleTimeString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
          });
        },
      },
      {
        data: 'durationMinutes',
        defaultContent: '-',
        orderable: true,
        title: 'Duration',
        render: function (data, type, row) {
          const hours = Math.floor(data / 60);
          const minutes = data % 60;
          return `${hours}h ${minutes}m`;
        },
      },
      {
        data: 'status',
        orderable: false,
        render: function (data) {
          const status = data || 'pending';

          const statusClass = {
            completed: 'success',
            upcoming: 'warning',
            live: 'danger',
            cancelled: 'secondary',
          };

          if (status === 'live') {
            return `
    <span class="badge rounded-pill bg-${statusClass[status] || 'secondary'}-subtle text-${statusClass[status] || 'secondary'} d-inline-flex align-items-center px-3 py-1">
      <span class="spinner-grow flex-shrink-0 me-2"
            style="width:10px;height:10px;" role="status"></span>
      <span class="fw-semibold">LIVE</span>
    </span>`;
          }

          return `
  <span class="badge rounded-pill bg-${statusClass[status] || 'secondary'}-subtle text-${statusClass[status] || 'secondary'} d-inline-flex align-items-center px-3 py-1">
    <i class="mdi mdi-circle-medium me-2"
       style="font-size:20px;line-height:1;"></i>
    <span class="fw-semibold">${status.toUpperCase()}</span>
  </span>`;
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
        <a href="/admin/workshops/${row.id}" title="View Details" class="link-primary fs-15"><i class="ri-eye-line"></i></a>
                </div>
          `;
        },
      },
    ],
  });
});
