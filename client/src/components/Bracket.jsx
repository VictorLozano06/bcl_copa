import React, { useEffect, useMemo, useState } from 'react';
import { Trophy, Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const COLUMN_WIDTH = 292;
const COLUMN_GAP = 44;
const ROUND_HEADER_HEIGHT = 56;
const MATCH_CARD_HEIGHT = 132;
const MATCH_SLOT_HEIGHT = 168;
const PHASE_BOTTOM_PADDING = 48;

const normalizeText = (value) =>
    (value || '')
        .toString()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim();

const getTeamIds = (matchup) => [matchup.local_id, matchup.visit_id].filter(Boolean);

const findConnectionTarget = (matchup, nextRound) => {
    if (!nextRound?.partidos?.length) return -1;

    if (matchup.winner_id) {
        const winnerTarget = nextRound.partidos.findIndex((candidate) =>
            [candidate.local_id, candidate.visit_id].includes(matchup.winner_id)
        );
        if (winnerTarget !== -1) return winnerTarget;
    }

    const teamIds = getTeamIds(matchup);
    if (teamIds.length) {
        const participantTarget = nextRound.partidos.findIndex((candidate) => {
            const candidateIds = getTeamIds(candidate);
            return teamIds.some((teamId) => candidateIds.includes(teamId));
        });
        if (participantTarget !== -1) return participantTarget;
    }

    const teamNames = [normalizeText(matchup.local_nombre), normalizeText(matchup.visit_nombre)].filter(Boolean);
    if (teamNames.length) {
        const nameTarget = nextRound.partidos.findIndex((candidate) =>
            [normalizeText(candidate.local_nombre), normalizeText(candidate.visit_nombre)].some((name) => teamNames.includes(name))
        );
        if (nameTarget !== -1) return nameTarget;
    }

    return -1;
};

const getFallbackPlayInPosition = (index, roundSize, nextRoundPositions) => {
    if (!nextRoundPositions?.length) {
        return index;
    }

    if (roundSize === 1) {
        return nextRoundPositions[Math.floor(nextRoundPositions.length / 2)];
    }

    const spreadIndex = roundSize === 1
        ? 0
        : Math.round((index / Math.max(roundSize - 1, 1)) * Math.max(nextRoundPositions.length - 1, 0));

    return nextRoundPositions[Math.min(spreadIndex, nextRoundPositions.length - 1)];
};

const buildRoundLayouts = (rounds) => {
    if (!rounds.length) {
        return [];
    }

    const mainRoundIndex = rounds.reduce((bestIndex, round, index, allRounds) =>
        round.partidos.length > allRounds[bestIndex].partidos.length ? index : bestIndex, 0);

    const mainRoundCount = Math.max(rounds[mainRoundIndex].partidos.length, 1);
    const layouts = rounds.map((round) => ({ ...round, positions: [] }));

    for (let roundIndex = mainRoundIndex; roundIndex < rounds.length; roundIndex += 1) {
        const step = 2 ** (roundIndex - mainRoundIndex);
        layouts[roundIndex].positions = rounds[roundIndex].partidos.map((_, matchupIndex) =>
            (step / 2) - 0.5 + matchupIndex * step
        );
    }

    for (let roundIndex = mainRoundIndex - 1; roundIndex >= 0; roundIndex -= 1) {
        const nextRound = rounds[roundIndex + 1];
        const nextPositions = layouts[roundIndex + 1].positions;
        const usedTargets = new Set();

        layouts[roundIndex].positions = rounds[roundIndex].partidos.map((matchup, matchupIndex) => {
            const inferredTarget = findConnectionTarget(matchup, nextRound);
            if (inferredTarget !== -1 && !usedTargets.has(inferredTarget)) {
                usedTargets.add(inferredTarget);
                return nextPositions[inferredTarget];
            }

            return getFallbackPlayInPosition(matchupIndex, rounds[roundIndex].partidos.length, nextPositions);
        });
    }

    const totalSlots = Math.max(mainRoundCount, 1);
    const height = totalSlots * MATCH_SLOT_HEIGHT + ROUND_HEADER_HEIGHT + PHASE_BOTTOM_PADDING;

    return layouts.map((round, roundIndex) => ({
        ...round,
        x: roundIndex * (COLUMN_WIDTH + COLUMN_GAP),
        nodes: round.partidos.map((matchup, matchupIndex) => ({
            ...matchup,
            roundIndex,
            matchupIndex,
            x: roundIndex * (COLUMN_WIDTH + COLUMN_GAP),
            y: ROUND_HEADER_HEIGHT + layouts[roundIndex].positions[matchupIndex] * MATCH_SLOT_HEIGHT,
            targetIndex: roundIndex < rounds.length - 1 ? findConnectionTarget(matchup, rounds[roundIndex + 1]) : -1,
        })),
    })).map((round) => ({ ...round, layoutHeight: height }));
};

const buildConnectors = (roundLayouts) => {
    const connectors = [];

    roundLayouts.forEach((round, roundIndex) => {
        const nextRound = roundLayouts[roundIndex + 1];
        if (!nextRound) return;

        round.nodes.forEach((node, nodeIndex) => {
            let target = null;

            if (node.targetIndex !== -1) {
                target = nextRound.nodes[node.targetIndex];
            } else if (nextRound.nodes.length && round.nodes.length >= nextRound.nodes.length) {
                const fallbackIndex = Math.min(Math.floor(nodeIndex / 2), nextRound.nodes.length - 1);
                target = nextRound.nodes[fallbackIndex];
            }

            if (!target) return;

            connectors.push({
                id: `${round.id_ronda}-${node.id_emparejamiento}-${target.id_emparejamiento}`,
                x1: node.x + COLUMN_WIDTH,
                y1: node.y + MATCH_CARD_HEIGHT / 2,
                x2: target.x,
                y2: target.y + MATCH_CARD_HEIGHT / 2,
            });
        });
    });

    return connectors;
};

const MatchNode = ({ matchup, t }) => {
    const localWinner = matchup.estado === 'finalizado' && matchup.goles_total_local > matchup.goles_total_visitante;
    const visitWinner = matchup.estado === 'finalizado' && matchup.goles_total_visitante > matchup.goles_total_local;
    const showWaitingSecondLeg = !matchup.vuelta && matchup.ida && !String(matchup.id_emparejamiento).startsWith('single_');

    return (
        <div
            className="card bracket-node"
            style={{
                position: 'absolute',
                left: 0,
                top: matchup.y,
                width: `${COLUMN_WIDTH}px`,
                height: `${MATCH_CARD_HEIGHT}px`,
                padding: '1rem 1.1rem',
                margin: 0,
                border: matchup.estado === 'finalizado' ? '1px solid rgba(212, 175, 55, 0.35)' : '1px solid rgba(255,255,255,0.07)',
                background: matchup.estado === 'finalizado'
                    ? 'linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0.015))'
                    : 'linear-gradient(180deg, rgba(255,255,255,0.03), rgba(255,255,255,0.015))',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxShadow: '0 14px 28px rgba(0,0,0,0.28)',
            }}
        >
            <TeamLine
                escudo={matchup.local_escudo}
                nombre={matchup.local_nombre || t('bracket.by_defining', 'Por definir')}
                score={matchup.goles_total_local}
                muted={matchup.estado === 'finalizado' && matchup.goles_total_local < matchup.goles_total_visitante}
                winner={localWinner}
            />

            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', justifyContent: 'flex-start' }}>
                {matchup.ida && (
                    <LegBadge
                        to={`/match/${matchup.ida.id_partido}`}
                        label={`${t('bracket.first_leg', 'Ida')}: ${matchup.ida.estado === 'finalizado' ? `${matchup.ida.goles_local}-${matchup.ida.goles_visitante}` : '-'}`}
                    />
                )}
                {matchup.vuelta && (
                    <LegBadge
                        to={`/match/${matchup.vuelta.id_partido}`}
                        label={`${t('bracket.second_leg', 'Vuelta')}: ${matchup.vuelta.estado === 'finalizado' ? `${matchup.vuelta.goles_local}-${matchup.vuelta.goles_visitante}` : '-'}`}
                    />
                )}
                {showWaitingSecondLeg && (
                    <span style={{
                        fontSize: '0.68rem',
                        color: 'var(--text-muted)',
                        border: '1px dashed rgba(255,255,255,0.12)',
                        borderRadius: '999px',
                        padding: '0.24rem 0.5rem',
                    }}>
                        {t('bracket.waiting_second_leg', 'Esperando vuelta')}
                    </span>
                )}
            </div>

            <TeamLine
                escudo={matchup.visit_escudo}
                nombre={matchup.visit_nombre || t('bracket.by_defining', 'Por definir')}
                score={matchup.goles_total_visitante}
                muted={matchup.estado === 'finalizado' && matchup.goles_total_visitante < matchup.goles_total_local}
                winner={visitWinner}
            />
        </div>
    );
};

const TeamLine = ({ escudo, nombre, score, muted, winner }) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', opacity: muted ? 0.45 : 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
            <img
                src={escudo || '/logo.png'}
                style={{ width: '24px', height: '24px', objectFit: 'contain', opacity: escudo ? 1 : 0.28, flexShrink: 0 }}
                alt=""
            />
            <span style={{
                fontSize: '0.98rem',
                color: nombre ? 'inherit' : 'var(--text-muted)',
                fontWeight: winner ? 800 : 600,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
            }}>
                {nombre}
            </span>
        </div>
        <span style={{ fontWeight: 800, fontSize: '1.55rem', color: 'var(--primary)', paddingLeft: '0.75rem' }}>{score}</span>
    </div>
);

const LegBadge = ({ to, label }) => (
    <Link
        to={to}
        style={{
            textDecoration: 'none',
            border: '1px solid rgba(255,255,255,0.09)',
            background: 'rgba(255,255,255,0.03)',
            padding: '0.24rem 0.55rem',
            borderRadius: '999px',
            fontSize: '0.68rem',
            color: 'var(--text-muted)',
        }}
    >
        {label}
    </Link>
);

const PhaseBracket = ({ phase, t }) => {
    const roundLayouts = useMemo(() => buildRoundLayouts(phase.rondas || []), [phase.rondas]);
    const connectors = useMemo(() => buildConnectors(roundLayouts), [roundLayouts]);
    const canvasWidth = Math.max(roundLayouts.length * COLUMN_WIDTH + Math.max(roundLayouts.length - 1, 0) * COLUMN_GAP, COLUMN_WIDTH);
    const canvasHeight = roundLayouts[0]?.layoutHeight || (ROUND_HEADER_HEIGHT + MATCH_CARD_HEIGHT + PHASE_BOTTOM_PADDING);

    return (
        <div style={{ marginBottom: '4rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2.5rem' }}>
                <div style={{ background: 'var(--accent)', padding: '0.8rem', borderRadius: '12px', display: 'flex' }}>
                    <Trophy size={24} color="#fff" />
                </div>
                <h2 style={{ fontSize: '2rem', margin: 0 }}>{phase.nombre}</h2>
            </div>

            <div className="bracket-scroll-wrapper" style={{ overflowX: 'auto', paddingBottom: '1rem' }}>
                <div style={{ position: 'relative', width: `${canvasWidth}px`, minHeight: `${canvasHeight}px` }}>
                    <svg
                        width={canvasWidth}
                        height={canvasHeight}
                        style={{ position: 'absolute', inset: 0, overflow: 'visible', pointerEvents: 'none' }}
                    >
                        {connectors.map((connector) => {
                            const middleX = connector.x1 + COLUMN_GAP / 2;
                            const path = `M ${connector.x1} ${connector.y1} L ${middleX} ${connector.y1} L ${middleX} ${connector.y2} L ${connector.x2} ${connector.y2}`;

                            return (
                                <path
                                    key={connector.id}
                                    d={path}
                                    fill="none"
                                    stroke="rgba(212, 175, 55, 0.28)"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                />
                            );
                        })}
                    </svg>

                    {roundLayouts.map((round) => (
                        <div key={round.id_ronda} style={{ position: 'absolute', left: `${round.x}px`, top: 0, width: `${COLUMN_WIDTH}px`, height: `${canvasHeight}px` }}>
                            <div style={{
                                height: `${ROUND_HEADER_HEIGHT}px`,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                textAlign: 'center',
                                padding: '0.75rem 1rem',
                                background: 'rgba(255,255,255,0.05)',
                                border: '1px solid rgba(255,255,255,0.06)',
                                borderRadius: '14px',
                                fontWeight: 800,
                                color: 'var(--primary)',
                                textTransform: 'uppercase',
                                fontSize: '0.95rem',
                                letterSpacing: '1px',
                            }}>
                                {round.nombre}
                            </div>

                            {round.nodes.map((matchup) => (
                                <MatchNode key={matchup.id_emparejamiento} matchup={matchup} t={t} />
                            ))}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

const Bracket = ({ seasonId }) => {
    const { t } = useTranslation();
    const [phases, setPhases] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!seasonId) return;
        setLoading(true);
        fetch(`/api/bracket.php?id_temporada=${seasonId}`)
            .then((res) => res.json())
            .then((data) => {
                setPhases(Array.isArray(data) ? data : []);
                setLoading(false);
            })
            .catch((err) => {
                console.error(err);
                setLoading(false);
            });
    }, [seasonId]);

    if (loading) {
        return (
            <div style={{ textAlign: 'center', padding: '3rem' }} className="animate-pulse">
                {t('bracket.loading', 'Cargando eliminatorias...')}
            </div>
        );
    }

    if (phases.length === 0) {
        return (
            <div className="card" style={{ textAlign: 'center', padding: '4rem', background: 'rgba(255,255,255,0.02)' }}>
                <Info size={40} style={{ marginBottom: '1rem', opacity: 0.2 }} />
                <p className="text-muted">{t('bracket.no_data', 'Aún no hay fases eliminatorias o cruces publicados.')}</p>
            </div>
        );
    }

    return (
        <div className="bracket-container animate-fade-in">
            {phases.map((phase) => (
                <PhaseBracket key={phase.id_fase} phase={phase} t={t} />
            ))}

            <style>{`
                .bracket-scroll-wrapper::-webkit-scrollbar {
                    height: 8px;
                }
                .bracket-scroll-wrapper::-webkit-scrollbar-track {
                    background: rgba(255,255,255,0.02);
                    border-radius: 999px;
                }
                .bracket-scroll-wrapper::-webkit-scrollbar-thumb {
                    background: rgba(212, 175, 55, 0.28);
                    border-radius: 999px;
                }
                .bracket-node {
                    transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
                }
                .bracket-node:hover {
                    transform: translateY(-2px);
                    border-color: rgba(212, 175, 55, 0.6) !important;
                    box-shadow: 0 18px 36px rgba(0,0,0,0.32);
                }
                @media (max-width: 768px) {
                    .bracket-container h2 {
                        font-size: 1.45rem !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default Bracket;
