import ArchivedPima from '../components/ArchivedPima';
import LoadFeedback from './ui/LoadFeedback';
import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Calendar, Clock, FileCheck2, Stethoscope, XCircle, CheckCircle2, MessageSquare } from 'lucide-react';
import API, { getApiError } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import ClinicalCard from './ui/ClinicalCard';
import ClinicalSelect from './ui/ClinicalSelect';
import ClinicalInput from './ui/ClinicalInput';
import StatusBadge from './ui/StatusBadge';
import MedicalButton from './ui/MedicalButton';
import AlertBanner from './ui/AlertBanner';
import EmptyState from './ui/EmptyState';
import UserAvatar from './ui/UserAvatar';
import {
  DOCTOR_SPECIALTIES,
  doctorMatchesSpecialtyFilter,
  formatSpecialtyLabel,
} from '../constants/specialties';

const STATUS_KEY = {
  pending: 'apptPending',
  confirmed: 'apptConfirmed',
  rejected: 'apptDeclined',
  declined: 'apptDeclined',
  cancelled: 'apptCancelled',
  completed: 'apptCompleted',
  reschedule_requested: 'apptReschedule',
};

const STATUS_TONE = {
  pending: 'moderate',
  confirmed: 'low',
  declined: 'high',
  rejected: 'high',
  cancelled: 'neutral',
  completed: 'info',
  reschedule_requested: 'moderate',
};

const HALF_HOUR_SLOTS = Array.from({ length: 16 }, (_, idx) => {
  const hour = String(9 + Math.floor(idx / 2)).padStart(2, '0');
  const minute = idx % 2 === 0 ? '00' : '30';
  return `${hour}:${minute}`;
});

function Appointments({ mode = 'patient', onChanged }) {
  const { lang, t } = useLanguage();
  const { avatarVersion } = useAuth();
  const isBn = lang === 'bn';
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [doctors, setDoctors] = useState([]);
  const [specialtyFilter, setSpecialtyFilter] = useState('ALL');
  const [mine, setMine] = useState([]);
  const [queue, setQueue] = useState([]);
  const [slots, setSlots] = useState([]);
  const [bounds, setBounds] = useState({ min_date: '', max_date: '' });
  const [form, setForm] = useState({
    kind: 'general',
    doctor_id: searchParams.get('doctor') || '',
    date: '',
    time: '',
    note: '',
  });
  const [timeDraftId, setTimeDraftId] = useState(null);
  const [timeDraft, setTimeDraft] = useState({ date: '', time: '10:00', note: '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [listState, setListState] = useState('loading');
  const loadPatient = () => {
    setListState('loading');
    API.get('/api/appointments/doctors')
      .then((res) => {
        const list = res.data.doctors || [];
        setDoctors(list);
        const paramDoc = searchParams.get('doctor');
        if (paramDoc && list.some((d) => String(d.id) === String(paramDoc))) {
          setForm((prev) => ({ ...prev, doctor_id: String(paramDoc) }));
        }
      })
      .catch(() => setDoctors([]));
    API.get('/api/appointments/mine')
      .then((res) => {
        setMine(res.data.appointments || []);
        setListState('ready');
      })
      .catch(() => setListState('error'));
    API.get('/api/appointments/meta')
      .then((res) => setBounds(res.data || {}))
      .catch(() => {});
  };

  const loadDoctor = () => {
    setListState('loading');
    API.get('/api/doctor/appointments')
      .then((res) => {
        setQueue(res.data.appointments || []);
        setListState('ready');
      })
      .catch(() => setListState('error'));
  };

  useEffect(() => {
    if (mode === 'doctor') loadDoctor();
    else loadPatient();
  }, [mode]);

  useEffect(() => {
    if (mode !== 'patient') return;
    const paramDoc = searchParams.get('doctor');
    setForm((prev) => ({
      ...prev,
      doctor_id: paramDoc || prev.doctor_id,
    }));
  }, [mode, searchParams]);

  useEffect(() => {
    if (mode !== 'patient' || !form.doctor_id || !form.date) {
      setSlots([]);
      return;
    }
    API.get('/api/appointments/slots', {
      params: { doctor_id: form.doctor_id, date: form.date },
    })
      .then((res) => setSlots(res.data.slots || []))
      .catch(() => setSlots([]));
  }, [mode, form.doctor_id, form.date]);

  const book = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setSubmitting(true);
    try {
      await API.post('/api/appointments', {
        doctor_id: Number(form.doctor_id),
        kind: form.kind,
        date: form.date,
        time: form.time,
        note: form.note,
      });
      setMessage(t('apptSent'));
      setForm((current) => ({ ...current, time: '', note: '' }));
      loadPatient();
      onChanged?.();
    } catch (err) {
      setError(getApiError(err, 'The time was not held.'));
    } finally {
      setSubmitting(false);
    }
  };

  const cancel = async (id) => {
    setError('');
    try {
      await API.post(`/api/appointments/${id}/cancel`);
      loadPatient();
      onChanged?.();
    } catch (err) {
      setError(getApiError(err, 'The time was not cancelled.'));
    }
  };

  const acceptSuggestion = async (id) => {
    setError('');
    setMessage('');
    try {
      await API.post(`/api/appointments/${id}/accept-suggestion`);
      setMessage(isBn ? 'প্রস্তাবিত সময় নিশ্চিত করা হয়েছে।' : 'Suggested appointment time confirmed.');
      loadPatient();
      onChanged?.();
    } catch (err) {
      setError(getApiError(err, 'Could not accept the suggested time.'));
    }
  };

  const decide = async (id, action) => {
    setError('');
    setMessage('');
    try {
      await API.post(`/api/doctor/appointments/${id}/${action}`);
      loadDoctor();
      onChanged?.();
    } catch (err) {
      setError(getApiError(err, 'The request was not updated.'));
    }
  };

  const submitTimeChange = async (id, isDoctorMode) => {
    if (!timeDraft.date || !timeDraft.time) return;
    setError('');
    setMessage('');
    try {
      if (isDoctorMode) {
        await API.post(`/api/doctor/appointments/${id}/suggest`, {
          date: timeDraft.date,
          time: timeDraft.time,
          note: timeDraft.note || 'Simulated alternative time',
        });
        loadDoctor();
      } else {
        await API.post(`/api/appointments/${id}/reschedule`, {
          date: timeDraft.date,
          time: timeDraft.time,
          note: timeDraft.note || 'Simulated reschedule',
        });
        loadPatient();
      }
      setTimeDraftId(null);
      setTimeDraft({ date: '', time: '10:00', note: '' });
      onChanged?.();
    } catch (err) {
      setError(getApiError(err, 'The alternative time could not be saved.'));
    }
  };

  if (mode === 'doctor') {
    return (
      <ClinicalCard accent="teal">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
            <div>
              <h3 className="text-base font-bold text-[#12304A]">{t('apptQueue')}</h3>
              <p className="text-xs text-[#64748B] mt-0.5">
                {isBn
                  ? 'সময় নিশ্চিত (Confirm) করলে রোগীর স্ক্রিনিং রেকর্ড ও সমন্বয় বার্তা সক্রিয় হবে।'
                  : 'Confirming an appointment unlocks Care Access to that patient’s saved screenings and coordination chat.'}
              </p>
            </div>
            <StatusBadge tone="info" size="sm" label={listState === 'ready' ? String(queue.length) : '—'} />
          </div>

          {error && (
            <AlertBanner tone="critical">
              <p>{error}</p>
            </AlertBanner>
          )}

          {listState !== 'ready' ? <LoadFeedback failed={listState === 'error'} retry={loadDoctor} /> : queue.length === 0 ? (
            <p className="text-xs text-[#64748B] py-3">{t('apptQueueEmpty')}</p>
          ) : (
            <div className="space-y-3">
              {queue.map((item) => (
                <div
                  key={item.id}
                  className="border border-[#E2E8F0] bg-[#F6F9FC] rounded-xl p-4 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <UserAvatar
                        userId={item.patient_id}
                        name={item.patient_name}
                        hasAvatar={Boolean(item.patient_has_avatar)}
                        version={avatarVersion}
                        size="sm"
                        rounded
                        tone="navy"
                      />
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-bold text-[#12304A]">
                            {item.patient_name} ·{' '}
                            {item.kind === 'general' ? (isBn ? 'সাধারণ পরামর্শ' : 'General appointment') : item.kind === 'heart' ? 'Cleveland' : (isBn ? 'পুরোনো পিমা রেকর্ড' : 'Archived Pima record')}
                          </p>
                          <StatusBadge
                            tone={STATUS_TONE[item.status] || 'neutral'}
                            size="sm"
                            label={t(STATUS_KEY[item.status] || 'apptPending')}
                          />
                        </div>
                        <p className="text-xs font-mono text-[#64748B]">
                          {item.date} · {item.time} {item.historical_only ? '' : `· ${item.screening_risk || '—'}`}
                        </p>
                        {item.note && (
                          <p className="text-xs text-[#334155] bg-white p-2 rounded-lg border border-[#E2E8F0] mt-1">
                            {item.note}
                          </p>
                        )}
                        {item.historical_only && <ArchivedPima record={item} isBn={isBn} />}
                        {item.suggested_date && (
                          <p className="text-xs font-semibold text-[#0F766E]">
                            {isBn ? 'প্রস্তাবিত নতুন সময়:' : 'Requested / Suggested:'}{' '}
                            {item.suggested_date} · {item.suggested_time}
                            {item.reschedule_note ? ` (${item.reschedule_note})` : ''}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 shrink-0">
                      {item.status === 'pending' && (
                        <>
                          <MedicalButton
                            type="button"
                            variant="primary"
                            size="sm"
                            onClick={() => decide(item.id, 'confirm')}
                            leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
                          >
                            {t('apptConfirm')}
                          </MedicalButton>
                          <MedicalButton
                            type="button"
                            variant="danger"
                            size="sm"
                            onClick={() => decide(item.id, 'decline')}
                            leftIcon={<XCircle className="w-3.5 h-3.5" />}
                          >
                            {t('apptDecline')}
                          </MedicalButton>
                        </>
                      )}
                      {item.status === 'reschedule_requested' && (
                        <MedicalButton
                          type="button"
                          variant="primary"
                          size="sm"
                          onClick={() => decide(item.id, 'confirm')}
                        >
                          {isBn ? 'প্রস্তাবিত সময় নিশ্চিত করুন' : 'Confirm New Time'}
                        </MedicalButton>
                      )}
                      {item.status === 'confirmed' && (
                        <>
                          <MedicalButton
                            type="button"
                            variant="outline"
                            size="sm"
                            leftIcon={<MessageSquare className="w-3.5 h-3.5" />}
                            onClick={() => navigate(`/messages?patient=${item.patient_id}`)}
                          >
                            {isBn ? 'বার্তা' : 'Message'}
                          </MedicalButton>
                          <MedicalButton
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => decide(item.id, 'complete')}
                          >
                            {isBn ? 'সম্পন্ন' : 'Complete'}
                          </MedicalButton>
                        </>
                      )}
                      {(item.status === 'pending' ||
                        item.status === 'confirmed' ||
                        item.status === 'reschedule_requested') && (
                        <MedicalButton
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setTimeDraftId(timeDraftId === item.id ? null : item.id);
                            setTimeDraft({ date: item.date || '', time: item.time || '10:00', note: '' });
                          }}
                        >
                          {isBn ? 'অন্য সময় দিন' : 'Suggest time'}
                        </MedicalButton>
                      )}
                    </div>
                  </div>

                  {timeDraftId === item.id && (
                    <div className="bg-white border border-[#CBD5E1] rounded-xl p-3 flex flex-wrap items-end gap-2">
                      <div>
                        <label className="block text-[11px] font-bold text-[#475569] mb-1">
                          {isBn ? 'প্রস্তাবিত তারিখ' : 'Suggested date'}
                        </label>
                        <input
                          type="date"
                          value={timeDraft.date}
                          onChange={(e) => setTimeDraft({ ...timeDraft, date: e.target.value })}
                          className="rounded-lg border border-[#CBD5E1] px-2.5 py-1.5 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#475569] mb-1">
                          {isBn ? 'সময় (৩০ মিনিট)' : '30-min slot'}
                        </label>
                        <select
                          value={timeDraft.time}
                          onChange={(e) => setTimeDraft({ ...timeDraft, time: e.target.value })}
                          className="rounded-lg border border-[#CBD5E1] px-2.5 py-1.5 text-xs bg-white"
                        >
                          {HALF_HOUR_SLOTS.map((tSlot) => (
                            <option key={tSlot} value={tSlot}>
                              {tSlot}
                            </option>
                          ))}
                        </select>
                      </div>
                      <input
                        type="text"
                        maxLength={120}
                        value={timeDraft.note}
                        onChange={(e) => setTimeDraft({ ...timeDraft, note: e.target.value })}
                        placeholder={isBn ? 'সংক্ষিপ্ত নোট (ঐচ্ছিক)' : 'Short note (optional)'}
                        className="flex-1 min-w-[160px] rounded-lg border border-[#CBD5E1] px-2.5 py-1.5 text-xs"
                      />
                      <MedicalButton
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={() => submitTimeChange(item.id, true)}
                      >
                        {isBn ? 'পাঠান' : 'Send Suggestion'}
                      </MedicalButton>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </ClinicalCard>
    );
  }

  const availableSlots = slots.filter((slot) => slot.available);

  const filteredDoctors = useMemo(
    () => doctors.filter((doc) => doctorMatchesSpecialtyFilter(doc.specialty, specialtyFilter)),
    [doctors, specialtyFilter]
  );

  const selectedDoctor = useMemo(
    () => doctors.find((d) => String(d.id) === String(form.doctor_id)) || null,
    [doctors, form.doctor_id]
  );

  const specialtyOptions = useMemo(() => {
    const items = [{ value: 'ALL', label: isBn ? 'সব বিশেষজ্ঞতা' : 'All Specialties' }];
    for (const spec of DOCTOR_SPECIALTIES) {
      if (doctors.some((d) => doctorMatchesSpecialtyFilter(d.specialty, spec.value))) {
        items.push({ value: spec.value, label: isBn ? spec.bn : spec.en });
      }
    }
    return items;
  }, [doctors, isBn]);

  return (
    <ClinicalCard accent="teal">
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#0D9488]" aria-hidden="true" />
              <h3 className="text-base sm:text-lg font-bold text-[#12304A]">{t('apptTitle')}</h3>
            </div>
            <p className="text-xs text-[#64748B] max-w-2xl leading-relaxed">{t('apptBody')}</p>
          </div>
          <StatusBadge
            tone="info"
            size="sm"
            label={
              isBn
                ? `${listState === 'ready' ? mine.length : '—'}টি অ্যাপয়েন্টমেন্ট`
                : `${listState === 'ready' ? mine.length : '—'} Scheduled / Requested`
            }
          />
        </div>

        {error && (
          <AlertBanner tone="critical">
            <p>{error}</p>
          </AlertBanner>
        )}

        {message && (
          <AlertBanner tone="success">
            <p>{message}</p>
          </AlertBanner>
        )}

        {doctors.length === 0 ? (
          <AlertBanner tone="warning">
            <p>{t('apptNoDoctor')}</p>
          </AlertBanner>
        ) : (
          <form onSubmit={book} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {specialtyOptions.length > 1 && (
              <div className="sm:col-span-2 space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                  {isBn ? 'বিশেষজ্ঞতা অনুযায়ী ডাক্তার বাছাই করুন' : 'Filter Doctors by Specialty'}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {specialtyOptions.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={specialtyFilter === opt.value}
                      onClick={() => {
                        setSpecialtyFilter(opt.value);
                        if (
                          opt.value !== 'ALL' &&
                          selectedDoctor &&
                          !doctorMatchesSpecialtyFilter(selectedDoctor.specialty, opt.value)
                        ) {
                          setForm((prev) => ({ ...prev, doctor_id: '', time: '' }));
                        }
                      }}
                      className={`px-3 py-1 rounded-full text-xs font-bold border transition cursor-pointer ${
                        specialtyFilter === opt.value
                          ? 'bg-[#12304A] text-white border-[#12304A]'
                          : 'bg-[#F8FAFC] text-[#334155] border-[#CBD5E1] hover:border-[#0D9488]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <ClinicalSelect
              id="appt-kind"
              label={t('apptKind')}
              value={form.kind}
              onChange={(e) => setForm({ ...form, kind: e.target.value })}
              options={[
                { value: 'general', label: isBn ? 'সাধারণ পরামর্শ' : 'General appointment' },
              ]}
            />

            <ClinicalSelect
              id="appt-doctor"
              label={t('apptDoctor')}
              required
              placeholder={t('genderSelect')}
              value={form.doctor_id}
              onChange={(e) => setForm({ ...form, doctor_id: e.target.value, time: '' })}
              options={filteredDoctors.map((doctor) => ({
                value: String(doctor.id),
                label: `${doctor.name}${doctor.specialty ? ` · ${formatSpecialtyLabel(doctor.specialty, isBn)}` : ''}`,
              }))}
            />

            {selectedDoctor && (
              <div className="sm:col-span-2 flex flex-wrap items-center gap-3 p-3 rounded-xl bg-[#F0FDFA] border border-[#99F6E4]">
                <UserAvatar
                  userId={selectedDoctor.id}
                  name={selectedDoctor.name}
                  hasAvatar={Boolean(selectedDoctor.has_avatar)}
                  version={avatarVersion}
                  size="md"
                  rounded
                  tone="teal"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-[#12304A] truncate">{selectedDoctor.name}</p>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#0F766E] font-semibold">
                    <span>{formatSpecialtyLabel(selectedDoctor.specialty, isBn)}</span>
                    {selectedDoctor.workplace && (
                      <span className="text-[#475569] font-normal">· {selectedDoctor.workplace}</span>
                    )}
                    {selectedDoctor.has_bmdc_certificate && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white text-emerald-700 border border-emerald-200 text-[10px]">
                        <FileCheck2 className="w-3 h-3" aria-hidden="true" />
                        {isBn ? 'বিএমডিসি ফাইল যুক্ত' : 'BMDC file on record'}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}

            <ClinicalInput
              id="appt-date"
              type="date"
              required
              label={t('apptDate')}
              min={bounds.min_date}
              max={bounds.max_date}
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value, time: '' })}
            />

            <ClinicalSelect
              id="appt-time"
              label={t('apptTime')}
              required
              placeholder={t('genderSelect')}
              value={form.time}
              onChange={(e) => setForm({ ...form, time: e.target.value })}
              options={availableSlots.map((slot) => ({
                value: slot.time,
                label: slot.time,
              }))}
              hint={
                form.doctor_id && form.date && availableSlots.length === 0
                  ? isBn
                    ? 'এই তারিখে কোনো খালি স্লট নেই।'
                    : 'No appointment slots available.'
                  : undefined
              }
            />

            <div className="sm:col-span-2">
              <ClinicalInput
                id="appt-note"
                label={t('apptNote')}
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                placeholder={t('apptNoteHint')}
                maxLength={160}
              />
            </div>

            <div className="sm:col-span-2 flex justify-end">
              <MedicalButton
                type="submit"
                variant="primary"
                size="md"
                loading={submitting}
                leftIcon={<Clock className="w-4 h-4" />}
              >
                {t('apptBook')}
              </MedicalButton>
            </div>
          </form>
        )}

        {/* Upcoming & Past Appointment Requests */}
        <div className="space-y-3 border-t border-[#E2E8F0] pt-5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
            {t('apptMine')}
          </h4>

          {listState !== 'ready' ? <LoadFeedback failed={listState === 'error'} retry={loadPatient} /> : mine.length === 0 ? (
            <EmptyState
              icon={Calendar}
              title={t('apptEmpty')}
              description={
                isBn
                  ? 'সাধারণ পরামর্শের জন্য উপরের ফর্ম থেকে চিকিৎসক ও সময় বেছে নিন।'
                  : 'Select an approved doctor, date, and 30-minute time slot above for a general appointment.'
              }
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {mine.map((item) => (
                <div
                  key={item.id}
                  className="border border-[#E2E8F0] bg-[#F6F9FC] rounded-xl p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <UserAvatar
                        userId={item.doctor_id}
                        name={item.doctor_name}
                        hasAvatar={Boolean(item.doctor_has_avatar)}
                        version={avatarVersion}
                        size="sm"
                        rounded
                        tone="teal"
                      />
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="text-sm font-bold text-[#12304A]">
                            {item.doctor_name} ·{' '}
                            {item.kind === 'general' ? (isBn ? 'সাধারণ পরামর্শ' : 'General appointment') : item.kind === 'heart' ? 'Cleveland' : (isBn ? 'পুরোনো পিমা রেকর্ড' : 'Archived Pima record')}
                          </p>
                        </div>
                        {item.doctor_specialty && (
                          <p className="text-[11px] font-semibold text-[#0F766E]">
                            {formatSpecialtyLabel(item.doctor_specialty, isBn)}
                          </p>
                        )}
                        <p className="text-xs font-mono text-[#64748B]">
                          {item.date} · {item.time}
                        </p>
                      {item.historical_only && <ArchivedPima record={item} isBn={isBn} />}
                      {item.suggested_date && (
                        <p className="text-xs font-semibold text-[#0F766E]">
                          {isBn ? 'প্রস্তাবিত সময়:' : 'Suggested slot:'} {item.suggested_date} ·{' '}
                          {item.suggested_time}
                        </p>
                      )}
                      {item.doctor_note && (
                        <p className="text-xs text-[#334155] bg-white px-2.5 py-1.5 rounded-lg border border-[#E2E8F0]">
                          {isBn ? 'ডাক্তারের নোট:' : 'Doctor note:'} {item.doctor_note}
                        </p>
                      )}
                        <div className="pt-1">
                          <StatusBadge
                            tone={STATUS_TONE[item.status] || 'neutral'}
                            size="sm"
                            label={t(STATUS_KEY[item.status] || 'apptPending')}
                          />
                        </div>
                      </div>
                    </div>

                    {(item.status === 'pending' ||
                      item.status === 'confirmed' ||
                      item.status === 'reschedule_requested') && (
                      <div className="flex flex-wrap gap-2">
                        {item.status === 'confirmed' && (
                          <>
                            <MedicalButton
                              type="button"
                              variant="primary"
                              size="sm"
                              leftIcon={<MessageSquare className="w-3.5 h-3.5" />}
                              onClick={() => navigate(`/messages?doctor=${item.doctor_id}`)}
                            >
                              {isBn ? 'সমন্বয় বার্তা' : 'Message Doctor'}
                            </MedicalButton>
                            <MedicalButton
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setTimeDraftId(timeDraftId === item.id ? null : item.id);
                                setTimeDraft({
                                  date: item.date || bounds.min_date || '',
                                  time: item.time || '10:00',
                                  note: '',
                                });
                              }}
                            >
                              {isBn ? 'সময় পরিবর্তন' : 'Reschedule'}
                            </MedicalButton>
                          </>
                        )}
                        {item.status === 'reschedule_requested' && item.suggested_date && (
                          <MedicalButton
                            type="button"
                            variant="primary"
                            size="sm"
                            onClick={() => acceptSuggestion(item.id)}
                          >
                            {isBn ? 'সময় গ্রহণ করুন' : 'Accept Suggested Time'}
                          </MedicalButton>
                        )}
                        <MedicalButton
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => cancel(item.id)}
                        >
                          {t('apptCancel')}
                        </MedicalButton>
                      </div>
                    )}
                  </div>

                  {timeDraftId === item.id && (
                    <div className="bg-white border border-[#CBD5E1] rounded-xl p-3 flex flex-wrap items-end gap-2">
                      <div>
                        <label className="block text-[11px] font-bold text-[#475569] mb-1">
                          {isBn ? 'নতুন তারিখ' : 'New date'}
                        </label>
                        <input
                          type="date"
                          min={bounds.min_date}
                          max={bounds.max_date}
                          value={timeDraft.date}
                          onChange={(e) => setTimeDraft({ ...timeDraft, date: e.target.value })}
                          className="rounded-lg border border-[#CBD5E1] px-2.5 py-1.5 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#475569] mb-1">
                          {isBn ? 'নতুন সময়' : 'New time'}
                        </label>
                        <select
                          value={timeDraft.time}
                          onChange={(e) => setTimeDraft({ ...timeDraft, time: e.target.value })}
                          className="rounded-lg border border-[#CBD5E1] px-2.5 py-1.5 text-xs bg-white"
                        >
                          {HALF_HOUR_SLOTS.map((tSlot) => (
                            <option key={tSlot} value={tSlot}>
                              {tSlot}
                            </option>
                          ))}
                        </select>
                      </div>
                      <MedicalButton
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={() => submitTimeChange(item.id, false)}
                      >
                        {isBn ? 'অনুরোধ পাঠান' : 'Request Change'}
                      </MedicalButton>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </ClinicalCard>
  );
}

export default Appointments;
