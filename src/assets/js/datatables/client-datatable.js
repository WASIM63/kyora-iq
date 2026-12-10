$(document).ready(function () {
  const queryParams = new URLSearchParams(window.location.search);
  $('#client-table').DataTable({
    processing: true,
    serverSide: true,
    responsive: true,
    ajax: {
      url: '/admin/users/clients?' + queryParams.toString(),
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
          columns: [2, 3, 4, 5],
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
      {
        data: 'profilePicture',
        orderable: false,
        render: function (data, type, row) {
          if (data) {
            return `<img src="/profilePictures/${data}" alt="Profile Picture" class="profile-picture-btn" width="40" height="40" data-name="${row.name}" data-profile-picture="${data}" data-bs-toggle="modal" 
              data-bs-target="#profile-picture-modal" style="cursor: pointer;">`;
          } else {
            return `<img src="/assets/images/users/user-dummy-img.jpg" data-name="${row.name}" data-profile-picture="${data}" class="profile-picture-btn" alt="Default Profile Picture"  width="40" height="40" data-bs-toggle="modal" 
              data-bs-target="#profile-picture-modal" style="cursor: pointer; border : 1px solid #ccc;">`;
          }
        },
      },
      { data: 'name', defaultContent: '-', orderable: true, title: 'Name' },
      { data: 'email', defaultContent: '-', orderable: true, title: 'Email' },
      {
        data: 'subscription.status',
        orderable: true,
        render: function (data) {
          if (data && data === 'active') {
            return `<span class="badge bg-success">KYORA IQ Pro</span>`;
          } else {
            const planName = 'Basic';
            return `<span class="badge bg-light text-dark border">${planName}</span>`;
          }
        },
      },

      {
        data: 'status',
        orderable: true,
        render: function (data) {
          const status = data || 'pending';

          const statusClass = {
            active: 'success',
            INACTIVE: 'warning',
            blocked: 'danger',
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
            <div >
        <div class="hstack gap-3 flex-wrap">
       
       <a href="javascript:void(0);" title="${row?.status === 'blocked' ? 'Unblock' : 'Block'} User" type="button" class="link-${row?.status === 'blocked' ? 'success' : 'danger'} fs-15 block-user-btn" data-id=${row.id} data-name="${row.name}" data-status="${row?.status}" data-is-consultant="false"><i class="ri-forbid-2-line"></i>
              </a>
                </div>
      </div>
          `;
        },
      },
    ],
  });

  $(document).on('click', '.profile-picture-btn', function () {
    const name = $(this).data('name');
    const profilePicture = $(this).data('profile-picture');

    $('#profile-picture-modal .modal-title').text('Profile Picture of ' + name);

    $('#profile-picture-modal-name').text(name);

    $('#profile-picture-modal img').attr(
      'src',
      profilePicture
        ? '/profilePictures/' + profilePicture
        : '/assets/images/users/user-dummy-img.jpg',
    );
  });
});
