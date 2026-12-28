export default function BorrowTable({
  records, onApproveReturn, onRequestReturn, busyRecordId,
}) {
  const admin = Boolean(onApproveReturn)
  if (records.length === 0) return <p>No borrowed books yet.</p>

  return (
    <table>
      <thead>
        <tr>
          {admin && <th>Customer</th>}
          <th>Book</th><th>Borrowed</th><th>Due</th><th>Return status</th><th>Fine (Rs)</th>
          {(admin || onRequestReturn) && <th>Action</th>}
        </tr>
      </thead>
      <tbody>
        {records.map((r) => (
          <tr key={r.id}>
            {admin && <td>{r.customer}<br /><small>{r.email}</small></td>}
            <td>{r.book}</td><td>{r.borrowDate}</td><td>{r.dueDate}</td>
            <td>{r.returnDate ? `Returned ${r.returnDate}` : r.returnRequested ? 'Awaiting admin approval' : 'On loan'}</td>
            <td>{r.fine}</td>
            {admin && <td>{!r.returnDate && r.returnRequested &&
              <button disabled={busyRecordId === r.id} onClick={() => onApproveReturn(r.id)}>
                {busyRecordId === r.id ? 'Approving...' : 'Approve return'}
              </button>}</td>}
            {!admin && onRequestReturn && (
              <td>{r.returnDate ? 'Complete' : r.returnRequested ? 'Awaiting approval' :
                <button disabled={busyRecordId === r.id} onClick={() => onRequestReturn(r.id)}>
                  {busyRecordId === r.id ? 'Sending...' : 'Request return'}
                </button>}</td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
