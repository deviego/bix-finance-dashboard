'use client';

import styled from 'styled-components';
import type { TableRow } from '@/lib/aggregate';
import { formatDayLabel } from '@/lib/dates';
import { formatSignedBrl } from '@/lib/money';
import { stateLabel } from '@/lib/states';

const Card = styled.section`
  margin-top: 16px;
  background: var(--card);
  color: var(--ink);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  padding: 16px;

  @media (min-width: 640px) { padding: 24px; }
`;

const Heading = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: end;
  margin-bottom: 14px;

  h2 { font-size: 20px; font-weight: 600; }
  p { color: var(--muted); font-size: 14px; }
`;

const TableWrap = styled.div`
  overflow-x: auto;

  @media (max-width: 720px) { display: none; }
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  min-width: 760px;
  font-variant-numeric: tabular-nums;

  th {
    text-align: left;
    font-size: 12px;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: var(--muted);
    font-weight: 600;
    padding: 8px 10px;
    border-bottom: 1px solid var(--line);
  }

  td {
    padding: 12px 10px;
    border-bottom: 1px solid var(--line);
    vertical-align: middle;
  }

  tbody tr { transition: background 140ms ease; }
  tbody tr:hover td { background: #fafafa; }
`;

const Amount = styled.span<{ $type: 'deposit' | 'withdraw' }>`
  font-weight: 650;
  color: ${({ $type }) => ($type === 'deposit' ? 'var(--income)' : 'var(--expense)')};
`;

const Pill = styled.span<{ $pending: boolean }>`
  display: inline-flex;
  align-items: center;
  height: 24px;
  padding: 0 8px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 650;
  background: ${({ $pending }) => ($pending ? 'var(--pending-soft)' : 'var(--paper-deep)')};
  color: ${({ $pending }) => ($pending ? 'var(--pending)' : 'var(--ink-soft)')};
`;

const CardList = styled.ol`
  display: none;
  list-style: none;
  margin: 0;
  padding: 0;
  gap: 10px;

  @media (max-width: 720px) { display: grid; }
`;

const Item = styled.li`
  border: 1px solid var(--line);
  border-radius: 14px;
  padding: 12px;
  display: grid;
  gap: 6px;

  &:hover { background: #fafafa; }
`;

const ItemTop = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 8px;
  align-items: baseline;
`;

const Meta = styled.p`
  color: var(--muted);
  font-size: 13px;
`;

const Pager = styled.nav`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
  margin-top: 14px;
`;

const Pages = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
`;

const PageButton = styled.button<{ $current?: boolean }>`
  min-width: 36px;
  height: 36px;
  padding: 0 10px;
  border-radius: 10px;
  border: 1px solid ${({ $current }) => ($current ? 'var(--teal)' : 'var(--line-strong)')};
  background: ${({ $current }) => ($current ? 'var(--teal)' : 'transparent')};
  color: ${({ $current }) => ($current ? '#fff' : 'var(--ink)')};
  font-weight: 600;

  &:hover:not(:disabled) {
    background: ${({ $current }) => ($current ? 'var(--teal-deep)' : 'var(--paper-deep)')};
  }

  &:disabled { opacity: 0.45; }
`;

const Empty = styled.p`
  padding: 28px 4px;
  color: var(--muted);
`;

function pageList(page: number, pageCount: number): Array<number | 'gap'> {
  const wanted = [1, page - 1, page, page + 1, pageCount].filter((value, index, all) => {
    return value >= 1 && value <= pageCount && all.indexOf(value) === index;
  });
  const items: Array<number | 'gap'> = [];
  wanted.forEach((value, index) => {
    if (index > 0 && value - wanted[index - 1] > 1) items.push('gap');
    items.push(value);
  });
  return items;
}

export function TransactionTable({
  rows,
  page,
  pageSize,
  total,
  pageCount,
  onPage,
}: {
  rows: TableRow[];
  page: number;
  pageSize: number;
  total: number;
  pageCount: number;
  onPage: (page: number) => void;
}) {
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <Card>
      <Heading>
        <div>
          <h2>Transaction history</h2>
          <p>Newest first. Pending rows are still inside the filtered set.</p>
        </div>
      </Heading>
      {rows.length === 0 ? (
        <Empty>No transactions in this filter.</Empty>
      ) : (
        <>
          <TableWrap>
            <Table>
              <caption className="sr-only">Filtered transactions, page {page} of {pageCount}</caption>
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Account</th>
                  <th scope="col">Industry</th>
                  <th scope="col">State</th>
                  <th scope="col">Type</th>
                  <th scope="col">Status</th>
                  <th scope="col">Amount</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id}>
                    <td><time dateTime={row.date}>{formatDayLabel(row.date)}</time></td>
                    <td>{row.account}</td>
                    <td>{row.industry}</td>
                    <td title={stateLabel(row.state)}>{row.state}</td>
                    <td>{row.type === 'deposit' ? 'Deposit' : 'Withdrawal'}</td>
                    <td><Pill $pending={row.pending}>{row.pending ? 'Pending' : 'Settled'}</Pill></td>
                    <td><Amount $type={row.type}>{formatSignedBrl(row.amountCents, row.type)}</Amount></td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </TableWrap>
          <CardList>
            {rows.map((row) => (
              <Item key={row.id}>
                <ItemTop>
                  <strong>{row.account}</strong>
                  <Amount $type={row.type}>{formatSignedBrl(row.amountCents, row.type)}</Amount>
                </ItemTop>
                <Meta>
                  <time dateTime={row.date}>{formatDayLabel(row.date)}</time>
                  {' · '}
                  {row.industry}
                  {' · '}
                  <span title={stateLabel(row.state)}>{row.state}</span>
                </Meta>
                <div>
                  <Pill $pending={row.pending}>{row.pending ? 'Pending' : 'Settled'}</Pill>
                </div>
              </Item>
            ))}
          </CardList>
        </>
      )}
      <Pager aria-label="Pagination">
        <p>
          {total === 0 ? 'No rows' : `Showing ${from.toLocaleString('en-US')}–${to.toLocaleString('en-US')} of ${total.toLocaleString('en-US')}`}
        </p>
        <Pages>
          <PageButton type="button" onClick={() => onPage(page - 1)} disabled={page <= 1}>
            Previous
          </PageButton>
          {pageList(page, pageCount).map((item, index) =>
            item === 'gap' ? (
              <span key={`gap-${index}`} aria-hidden="true">…</span>
            ) : (
              <PageButton key={item} type="button" $current={item === page} onClick={() => onPage(item)} aria-current={item === page ? 'page' : undefined}>
                {item}
              </PageButton>
            ),
          )}
          <PageButton type="button" onClick={() => onPage(page + 1)} disabled={page >= pageCount}>
            Next
          </PageButton>
        </Pages>
      </Pager>
    </Card>
  );
}
