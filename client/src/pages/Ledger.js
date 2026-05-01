import React, { useState, useEffect, useCallback, useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import globalContext from '../context/global/globalContext';
import Container from '../components/layout/Container';
import RelativeWrapper from '../components/layout/RelativeWrapper';
import HeadingWithLogo from '../components/typography/HeadingWithLogo';
import Button from '../components/buttons/Button';
import Text from '../components/typography/Text';
import Loader from '../components/loading/Loader';
import { Select } from '../components/forms/Select';
import { Label } from '../components/forms/Label';
import { ButtonGroup } from '../components/forms/ButtonGroup';
import { useApi } from '../apis';
import { formatType, formatDate, formatChips } from '../helpers/common';

const PAGE_LIMIT = 10;
const TYPES = [
  { value: '', label: 'All' },
  { value: 'free_chips', label: 'Free Chips' },
  { value: 'buy_in', label: 'Buy-in' },
  { value: 'win', label: 'Win' },
  { value: 'cash_out', label: 'Cash Out' },
  { value: 'blind', label: 'Blind' },
  { value: 'raise', label: 'Raise' },
  { value: 'call', label: 'Call' },
];

const POSITIVE_TYPES = new Set(['win', 'free_chips', 'cash_out']);

const LedgerTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 0.95rem;

  th,
  td {
    padding: 0.6rem 0.75rem;
    text-align: left;
    color: #000;
    border-bottom: 1px solid rgba(0, 0, 0, 0.1);
  }

  th {
    font-weight: 600;
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: rgba(0, 0, 0, 0.45);
  }

  @media screen and (max-width: 600px) {
    font-size: 0.82rem;

    th,
    td {
      padding: 0.5rem 0.4rem;
    }
  }
`;

const TextColor = styled.span`
  font-weight: 600;
  color: ${(props) => (POSITIVE_TYPES.has(props.$type) ? '#2e7d32' : '#c62828')};
`;


const Ledger = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { getLedger } = useApi();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [typeFilter, setTypeFilter] = useState('');
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrevious, setHasPrevious] = useState(false);
  const { walletAddress: contextWallet } = useContext(globalContext);
  const walletAddress = contextWallet || location.state?.walletAddress || localStorage.getItem('playWalletAddress') || '';


  const totalPages = Math.ceil(count / PAGE_LIMIT) || 1;

  const fetchLedger = useCallback(async (type, page) => {
    if(loading) return;

    setLoading(true);
    setError(null);
    try {
      const data = await getLedger(type, page, PAGE_LIMIT);
      if (data) {
        setEntries(data.results || []);
        setCount(data.count || 0);
        setHasNext(data.next !== null);
        setHasPrevious(data.previous !== null);
      } else {
        setError('Failed to load ledger');
      }
    } catch (err) {
      setError(err.message || 'Failed to load ledger');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!walletAddress) {
      navigate('/');
      return;
    }

    fetchLedger(typeFilter, page);
  }, [typeFilter, page, walletAddress]);

  const handleTypeChange = (e) => {
    setTypeFilter(e.target.value);
    setPage(1);
  };

  return (
    <RelativeWrapper>
      <Container
        fullHeight
        flexDirection="column"
        justifyContent="flex-start"
        contentCenteredMobile
        alignItems="center"
        padding="6rem 2rem 2rem 2rem"
      >
        <div style={{ width: '100%', maxWidth: '720px' }}>
          <HeadingWithLogo textCentered hideIconOnMobile={false}>
            Player Ledger
          </HeadingWithLogo>

          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <Label htmlFor="type-filter" style={{ color: '#000', flex: 1}}>Filter by type</Label>
            <Select
              id="type-filter"
              value={typeFilter}
              onChange={handleTypeChange}
              style={{ color: '#000', flex: 1, textAlign: 'center' }}
            >
              {TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </Select>
          </div>

          {loading && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '5rem 0' }}>
              <Loader />
            </div>
          )}
          {error && <Text textAlign="center" style={{ color: '#000', padding: '5rem 0' }}>{error}</Text>}

          {!loading && !error && entries.length === 0 && (
            <Text textAlign="center" style={{ color: '#000', padding: '5rem 0' }}>No transactions found.</Text>
          )}

          {!loading && !error && entries.length > 0 && (
            <LedgerTable>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Balance</th>
                  <th>Stack</th>
                  <th>Table</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((e) => (
                  <tr key={e.id}>
                    <td>{formatDate(e.createdAt)}</td>
                    <td>
                        {formatType(e.type)}
                    </td>
                    <td>
                      <TextColor $type={e.type}>
                        {POSITIVE_TYPES.has(e.type) ? '+' : '-'}
                        {formatChips(e.amount)}
                      </TextColor>
                    </td>
                    <td>{e.balance != null ? formatChips(e.balance) : '--'}</td>
                    <td>{e.stack != null ? formatChips(e.stack) : '--'}</td>
                    <td>{e.tableId != null ? e.tableId : '--'}</td>
                  </tr>
                ))}
              </tbody>
            </LedgerTable>
          )}

            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', margin: '1rem 0' }}>
              <Button small disabled={!hasPrevious} onClick={() => setPage((p) => p - 1)}>
                Previous
              </Button>
              <Text style={{ color: '#000', margin: 0 }}>
                Page {page} of {totalPages}
              </Text>
              <Button small disabled={!hasNext} onClick={() => setPage((p) => p + 1)}>
                Next
              </Button>
            </div>

          <ButtonGroup style={{ textAlign: 'center' }}>
            <Button as={Link} to="/play" primary fullWidthOnMobile>
              Back to Game
            </Button>
          </ButtonGroup>
        </div>
      </Container>
    </RelativeWrapper>
  );
};

export default Ledger;
