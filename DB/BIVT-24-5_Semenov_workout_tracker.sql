--
-- PostgreSQL database dump
--

\restrict s1befEqeayWcCs6C4YcLYSP8W63TwziGahNwKoq6rG3dJ5jYGSh95ycEFqKk3D9

-- Dumped from database version 18.4
-- Dumped by pg_dump version 18.4

-- Started on 2026-06-05 00:32:17

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- TOC entry 237 (class 1255 OID 16484)
-- Name: fn_calc_1rm(numeric, integer); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.fn_calc_1rm(p_weight numeric, p_reps integer) RETURNS numeric
    LANGUAGE plpgsql
    AS $$
BEGIN
    -- Формула Эпли: 1RM = weight * (1 + reps/30)
    RETURN ROUND(p_weight * (1 + p_reps / 30.0), 2);
END;
$$;


ALTER FUNCTION public.fn_calc_1rm(p_weight numeric, p_reps integer) OWNER TO postgres;

--
-- TOC entry 235 (class 1255 OID 16482)
-- Name: fn_calc_total_volume(integer, integer); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.fn_calc_total_volume(p_user_id integer, p_exercise_id integer) RETURNS numeric
    LANGUAGE plpgsql
    AS $$
DECLARE
    v_total_volume DECIMAL := 0;
BEGIN
    SELECT COALESCE(SUM(we.sets * we.reps * we.weight_kg), 0)
    INTO v_total_volume
    FROM workout_exercises we
    JOIN workouts w ON we.workout_id = w.id
    WHERE w.user_id = p_user_id 
    AND we.exercise_id = p_exercise_id;
    
    RETURN v_total_volume;
END;
$$;


ALTER FUNCTION public.fn_calc_total_volume(p_user_id integer, p_exercise_id integer) OWNER TO postgres;

--
-- TOC entry 236 (class 1255 OID 16483)
-- Name: fn_get_personal_record(integer, integer); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.fn_get_personal_record(p_user_id integer, p_exercise_id integer) RETURNS numeric
    LANGUAGE plpgsql
    AS $$
DECLARE
    v_max_weight DECIMAL := 0;
BEGIN
    SELECT COALESCE(MAX(we.weight_kg), 0)
    INTO v_max_weight
    FROM workout_exercises we
    JOIN workouts w ON we.workout_id = w.id
    WHERE w.user_id = p_user_id 
    AND we.exercise_id = p_exercise_id;
    
    RETURN v_max_weight;
END;
$$;


ALTER FUNCTION public.fn_get_personal_record(p_user_id integer, p_exercise_id integer) OWNER TO postgres;

--
-- TOC entry 240 (class 1255 OID 16487)
-- Name: sp_anonymize_user(integer); Type: PROCEDURE; Schema: public; Owner: postgres
--

CREATE PROCEDURE public.sp_anonymize_user(IN p_user_id integer)
    LANGUAGE plpgsql
    AS $$
BEGIN
    -- Анонимизируем данные пользователя
    UPDATE users
    SET 
        email = CONCAT('deleted_', id, '@deleted.com'),
        full_name = 'Deleted User',
        password_hash = ''
    WHERE id = p_user_id;
    
    COMMIT;
END;
$$;


ALTER PROCEDURE public.sp_anonymize_user(IN p_user_id integer) OWNER TO postgres;

--
-- TOC entry 239 (class 1255 OID 16486)
-- Name: sp_archive_old_workouts(date); Type: PROCEDURE; Schema: public; Owner: postgres
--

CREATE PROCEDURE public.sp_archive_old_workouts(IN p_archive_date date)
    LANGUAGE plpgsql
    AS $$
BEGIN
    -- Помечаем старые тренировки как архивные (добавляем в notes пометку)
    UPDATE workouts
    SET notes = CONCAT(COALESCE(notes, ''), ' [ARCHIVED]')
    WHERE workout_date < p_archive_date;
    
    COMMIT;
END;
$$;


ALTER PROCEDURE public.sp_archive_old_workouts(IN p_archive_date date) OWNER TO postgres;

--
-- TOC entry 238 (class 1255 OID 16485)
-- Name: sp_create_workout_full(integer, date, integer, text, jsonb); Type: PROCEDURE; Schema: public; Owner: postgres
--

CREATE PROCEDURE public.sp_create_workout_full(IN p_user_id integer, IN p_workout_date date, IN p_duration_minutes integer, IN p_notes text, IN p_exercises jsonb)
    LANGUAGE plpgsql
    AS $$
DECLARE
    v_workout_id INTEGER;
    v_exercise JSONB;
BEGIN
    -- Создаем тренировку
    INSERT INTO workouts (user_id, workout_date, duration_minutes, notes)
    VALUES (p_user_id, p_workout_date, p_duration_minutes, p_notes)
    RETURNING id INTO v_workout_id;
    
    -- Добавляем упражнения
    FOR v_exercise IN SELECT * FROM jsonb_array_elements(p_exercises)
    LOOP
        INSERT INTO workout_exercises (workout_id, exercise_id, sets, reps, weight_kg)
        VALUES (
            v_workout_id,
            (v_exercise->>'exercise_id')::INTEGER,
            (v_exercise->>'sets')::INTEGER,
            (v_exercise->>'reps')::INTEGER,
            (v_exercise->>'weight_kg')::DECIMAL
        );
    END LOOP;
    
    COMMIT;
END;
$$;


ALTER PROCEDURE public.sp_create_workout_full(IN p_user_id integer, IN p_workout_date date, IN p_duration_minutes integer, IN p_notes text, IN p_exercises jsonb) OWNER TO postgres;

--
-- TOC entry 232 (class 1255 OID 16476)
-- Name: trg_audit_workouts_func(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.trg_audit_workouts_func() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    IF TG_OP = 'DELETE' THEN
        INSERT INTO audit_log (table_name, action, old_data, new_data)
        VALUES ('workouts', 'DELETE', row_to_json(OLD)::jsonb, NULL);
        RETURN OLD;
    ELSIF TG_OP = 'UPDATE' THEN
        INSERT INTO audit_log (table_name, action, old_data, new_data)
        VALUES ('workouts', 'UPDATE', row_to_json(OLD)::jsonb, row_to_json(NEW)::jsonb);
        RETURN NEW;
    ELSIF TG_OP = 'INSERT' THEN
        INSERT INTO audit_log (table_name, action, old_data, new_data)
        VALUES ('workouts', 'INSERT', NULL, row_to_json(NEW)::jsonb);
        RETURN NEW;
    END IF;
    RETURN NULL;
END;
$$;


ALTER FUNCTION public.trg_audit_workouts_func() OWNER TO postgres;

--
-- TOC entry 234 (class 1255 OID 16480)
-- Name: trg_update_last_workout_func(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.trg_update_last_workout_func() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
        UPDATE users 
        SET last_workout_date = NEW.workout_date
        WHERE id = NEW.user_id;
    END IF;
    RETURN NEW;
END;
$$;


ALTER FUNCTION public.trg_update_last_workout_func() OWNER TO postgres;

--
-- TOC entry 233 (class 1255 OID 16478)
-- Name: trg_validate_workout_exercise_func(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.trg_validate_workout_exercise_func() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    -- Проверка: вес не может быть отрицательным
    IF NEW.weight_kg < 0 THEN
        RAISE EXCEPTION 'Вес не может быть отрицательным! Получено: %', NEW.weight_kg;
    END IF;
    
    -- Проверка: подходы и повторения должны быть положительными
    IF NEW.sets <= 0 OR NEW.reps <= 0 THEN
        RAISE EXCEPTION 'Количество подходов и повторений должно быть больше 0!';
    END IF;
    
    RETURN NEW;
END;
$$;


ALTER FUNCTION public.trg_validate_workout_exercise_func() OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 228 (class 1259 OID 16464)
-- Name: audit_log; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.audit_log (
    id integer NOT NULL,
    table_name character varying(50) NOT NULL,
    action character varying(10) NOT NULL,
    old_data jsonb,
    new_data jsonb,
    changed_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.audit_log OWNER TO postgres;

--
-- TOC entry 227 (class 1259 OID 16463)
-- Name: audit_log_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.audit_log_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.audit_log_id_seq OWNER TO postgres;

--
-- TOC entry 5095 (class 0 OID 0)
-- Dependencies: 227
-- Name: audit_log_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.audit_log_id_seq OWNED BY public.audit_log.id;


--
-- TOC entry 222 (class 1259 OID 16406)
-- Name: exercises; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.exercises (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    description text,
    muscle_group character varying(50)
);


ALTER TABLE public.exercises OWNER TO postgres;

--
-- TOC entry 221 (class 1259 OID 16405)
-- Name: exercises_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.exercises_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.exercises_id_seq OWNER TO postgres;

--
-- TOC entry 5096 (class 0 OID 0)
-- Dependencies: 221
-- Name: exercises_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.exercises_id_seq OWNED BY public.exercises.id;


--
-- TOC entry 220 (class 1259 OID 16390)
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id integer NOT NULL,
    email character varying(255) NOT NULL,
    password_hash character varying(255) NOT NULL,
    full_name character varying(100) NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    last_workout_date timestamp without time zone
);


ALTER TABLE public.users OWNER TO postgres;

--
-- TOC entry 219 (class 1259 OID 16389)
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_id_seq OWNER TO postgres;

--
-- TOC entry 5097 (class 0 OID 0)
-- Dependencies: 219
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- TOC entry 226 (class 1259 OID 16438)
-- Name: workout_exercises; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.workout_exercises (
    id integer NOT NULL,
    workout_id integer NOT NULL,
    exercise_id integer NOT NULL,
    sets integer NOT NULL,
    reps integer NOT NULL,
    weight_kg numeric(5,2),
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT workout_exercises_reps_check CHECK ((reps > 0)),
    CONSTRAINT workout_exercises_sets_check CHECK ((sets > 0)),
    CONSTRAINT workout_exercises_weight_kg_check CHECK ((weight_kg >= (0)::numeric))
);


ALTER TABLE public.workout_exercises OWNER TO postgres;

--
-- TOC entry 224 (class 1259 OID 16419)
-- Name: workouts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.workouts (
    id integer NOT NULL,
    user_id integer NOT NULL,
    workout_date date DEFAULT CURRENT_DATE NOT NULL,
    duration_minutes integer,
    notes text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.workouts OWNER TO postgres;

--
-- TOC entry 230 (class 1259 OID 16493)
-- Name: vw_active_exercises; Type: VIEW; Schema: public; Owner: postgres
--

CREATE VIEW public.vw_active_exercises AS
 SELECT DISTINCT e.id AS exercise_id,
    e.name AS exercise_name,
    e.muscle_group,
    count(DISTINCT w.user_id) AS users_count
   FROM ((public.exercises e
     JOIN public.workout_exercises we ON ((e.id = we.exercise_id)))
     JOIN public.workouts w ON ((we.workout_id = w.id)))
  WHERE (w.workout_date >= (CURRENT_DATE - '30 days'::interval))
  GROUP BY e.id, e.name, e.muscle_group;


ALTER VIEW public.vw_active_exercises OWNER TO postgres;

--
-- TOC entry 229 (class 1259 OID 16488)
-- Name: vw_user_monthly_stats; Type: VIEW; Schema: public; Owner: postgres
--

CREATE VIEW public.vw_user_monthly_stats AS
 SELECT u.id AS user_id,
    u.full_name,
    date_trunc('month'::text, (w.workout_date)::timestamp with time zone) AS month,
    count(DISTINCT w.id) AS total_workouts,
    sum((((we.sets * we.reps))::numeric * we.weight_kg)) AS total_volume
   FROM ((public.users u
     JOIN public.workouts w ON ((u.id = w.user_id)))
     JOIN public.workout_exercises we ON ((w.id = we.workout_id)))
  GROUP BY u.id, u.full_name, (date_trunc('month'::text, (w.workout_date)::timestamp with time zone))
  ORDER BY u.id, (date_trunc('month'::text, (w.workout_date)::timestamp with time zone));


ALTER VIEW public.vw_user_monthly_stats OWNER TO postgres;

--
-- TOC entry 231 (class 1259 OID 16498)
-- Name: vw_workout_details_full; Type: VIEW; Schema: public; Owner: postgres
--

CREATE VIEW public.vw_workout_details_full AS
 SELECT w.id AS workout_id,
    u.full_name AS user_name,
    w.workout_date,
    w.duration_minutes,
    e.name AS exercise_name,
    we.sets,
    we.reps,
    we.weight_kg,
        CASE
            WHEN (we.weight_kg > (0)::numeric) THEN public.fn_calc_1rm(we.weight_kg, we.reps)
            ELSE (0)::numeric
        END AS estimated_1rm
   FROM (((public.workouts w
     JOIN public.users u ON ((w.user_id = u.id)))
     JOIN public.workout_exercises we ON ((w.id = we.workout_id)))
     JOIN public.exercises e ON ((we.exercise_id = e.id)))
  ORDER BY w.workout_date DESC, w.id;


ALTER VIEW public.vw_workout_details_full OWNER TO postgres;

--
-- TOC entry 225 (class 1259 OID 16437)
-- Name: workout_exercises_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.workout_exercises_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.workout_exercises_id_seq OWNER TO postgres;

--
-- TOC entry 5098 (class 0 OID 0)
-- Dependencies: 225
-- Name: workout_exercises_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.workout_exercises_id_seq OWNED BY public.workout_exercises.id;


--
-- TOC entry 223 (class 1259 OID 16418)
-- Name: workouts_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.workouts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.workouts_id_seq OWNER TO postgres;

--
-- TOC entry 5099 (class 0 OID 0)
-- Dependencies: 223
-- Name: workouts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.workouts_id_seq OWNED BY public.workouts.id;


--
-- TOC entry 4905 (class 2604 OID 16467)
-- Name: audit_log id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.audit_log ALTER COLUMN id SET DEFAULT nextval('public.audit_log_id_seq'::regclass);


--
-- TOC entry 4899 (class 2604 OID 16409)
-- Name: exercises id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.exercises ALTER COLUMN id SET DEFAULT nextval('public.exercises_id_seq'::regclass);


--
-- TOC entry 4897 (class 2604 OID 16393)
-- Name: users id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- TOC entry 4903 (class 2604 OID 16441)
-- Name: workout_exercises id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.workout_exercises ALTER COLUMN id SET DEFAULT nextval('public.workout_exercises_id_seq'::regclass);


--
-- TOC entry 4900 (class 2604 OID 16422)
-- Name: workouts id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.workouts ALTER COLUMN id SET DEFAULT nextval('public.workouts_id_seq'::regclass);


--
-- TOC entry 5089 (class 0 OID 16464)
-- Dependencies: 228
-- Data for Name: audit_log; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.audit_log (id, table_name, action, old_data, new_data, changed_at) FROM stdin;
1	workouts	INSERT	\N	{"id": 5, "notes": "Тестовая тренировка", "user_id": 4, "created_at": "2026-06-04T23:44:08.845977", "workout_date": "2026-06-05", "duration_minutes": 60}	2026-06-04 23:44:08.845977
2	workouts	INSERT	\N	{"id": 6, "notes": "Тестовая тренировка", "user_id": 4, "created_at": "2026-06-04T23:47:40.789174", "workout_date": "2026-06-05", "duration_minutes": 60}	2026-06-04 23:47:40.789174
3	workouts	INSERT	\N	{"id": 7, "notes": "Тестовая тренировка", "user_id": 4, "created_at": "2026-06-04T23:49:43.968453", "workout_date": "2026-06-05", "duration_minutes": 60}	2026-06-04 23:49:43.968453
4	workouts	INSERT	\N	{"id": 8, "notes": "Тестовая тренировка", "user_id": 4, "created_at": "2026-06-04T23:52:56.5688", "workout_date": "2026-06-05", "duration_minutes": 60}	2026-06-04 23:52:56.5688
5	workouts	DELETE	{"id": 6, "notes": "Тестовая тренировка", "user_id": 4, "created_at": "2026-06-04T23:47:40.789174", "workout_date": "2026-06-05", "duration_minutes": 60}	\N	2026-06-05 00:25:06.608301
\.


--
-- TOC entry 5083 (class 0 OID 16406)
-- Dependencies: 222
-- Data for Name: exercises; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.exercises (id, name, description, muscle_group) FROM stdin;
1	Жим лежа	Классический жим штанги лежа	Грудь
2	Приседания	Приседания со штангой	Ноги
3	Становая тяга	Классическая становая тяга	Спина
4	Подтягивания	Подтягивания на перекладине	Спина
5	Отжимания	Отжимания от пола	Грудь
\.


--
-- TOC entry 5081 (class 0 OID 16390)
-- Dependencies: 220
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, email, password_hash, full_name, created_at, last_workout_date) FROM stdin;
1	ivanov@test.ru	$2b$10$abc123	Иванов Иван Иванович	2026-06-04 20:01:14.033586	\N
2	petrov@test.ru	$2b$10$def456	Петров Петр Петрович	2026-06-04 20:01:14.033586	\N
3	sidorov@test.ru	$2b$10$ghi789	Сидоров Сидор Сидорович	2026-06-04 20:01:14.033586	\N
4	test@test.ru	$2b$10$D8hUeO7lDDj2IEAHiXXdg.w8IXfCoAGCqo01upEijW2q62pp12AF2	Тестовый Пользователь	2026-06-04 23:43:18.196628	2026-06-05 00:00:00
\.


--
-- TOC entry 5087 (class 0 OID 16438)
-- Dependencies: 226
-- Data for Name: workout_exercises; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.workout_exercises (id, workout_id, exercise_id, sets, reps, weight_kg, created_at) FROM stdin;
1	1	1	4	10	80.00	2026-06-04 20:01:14.033586
2	1	4	3	8	0.00	2026-06-04 20:01:14.033586
3	2	2	5	5	100.00	2026-06-04 20:01:14.033586
4	2	3	3	8	120.00	2026-06-04 20:01:14.033586
5	3	2	4	12	70.00	2026-06-04 20:01:14.033586
6	4	1	3	10	60.00	2026-06-04 20:01:14.033586
7	4	5	3	15	0.00	2026-06-04 20:01:14.033586
8	8	1	3	10	50.00	2026-06-04 23:52:56.579977
\.


--
-- TOC entry 5085 (class 0 OID 16419)
-- Dependencies: 224
-- Data for Name: workouts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.workouts (id, user_id, workout_date, duration_minutes, notes, created_at) FROM stdin;
1	1	2026-06-01	60	Отличная тренировка	2026-06-04 20:01:14.033586
2	1	2026-06-03	45	Немного устал	2026-06-04 20:01:14.033586
3	2	2026-06-02	90	День ног	2026-06-04 20:01:14.033586
4	3	2026-06-01	60	Full body	2026-06-04 20:01:14.033586
5	4	2026-06-05	60	Тестовая тренировка	2026-06-04 23:44:08.845977
7	4	2026-06-05	60	Тестовая тренировка	2026-06-04 23:49:43.968453
8	4	2026-06-05	60	Тестовая тренировка	2026-06-04 23:52:56.5688
\.


--
-- TOC entry 5100 (class 0 OID 0)
-- Dependencies: 227
-- Name: audit_log_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.audit_log_id_seq', 5, true);


--
-- TOC entry 5101 (class 0 OID 0)
-- Dependencies: 221
-- Name: exercises_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.exercises_id_seq', 5, true);


--
-- TOC entry 5102 (class 0 OID 0)
-- Dependencies: 219
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_id_seq', 5, true);


--
-- TOC entry 5103 (class 0 OID 0)
-- Dependencies: 225
-- Name: workout_exercises_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.workout_exercises_id_seq', 8, true);


--
-- TOC entry 5104 (class 0 OID 0)
-- Dependencies: 223
-- Name: workouts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.workouts_id_seq', 8, true);


--
-- TOC entry 4923 (class 2606 OID 16475)
-- Name: audit_log audit_log_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.audit_log
    ADD CONSTRAINT audit_log_pkey PRIMARY KEY (id);


--
-- TOC entry 4915 (class 2606 OID 16417)
-- Name: exercises exercises_name_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.exercises
    ADD CONSTRAINT exercises_name_key UNIQUE (name);


--
-- TOC entry 4917 (class 2606 OID 16415)
-- Name: exercises exercises_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.exercises
    ADD CONSTRAINT exercises_pkey PRIMARY KEY (id);


--
-- TOC entry 4911 (class 2606 OID 16404)
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- TOC entry 4913 (class 2606 OID 16402)
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- TOC entry 4921 (class 2606 OID 16452)
-- Name: workout_exercises workout_exercises_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.workout_exercises
    ADD CONSTRAINT workout_exercises_pkey PRIMARY KEY (id);


--
-- TOC entry 4919 (class 2606 OID 16431)
-- Name: workouts workouts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.workouts
    ADD CONSTRAINT workouts_pkey PRIMARY KEY (id);


--
-- TOC entry 4927 (class 2620 OID 16477)
-- Name: workouts trg_audit_workouts; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER trg_audit_workouts AFTER INSERT OR DELETE OR UPDATE ON public.workouts FOR EACH ROW EXECUTE FUNCTION public.trg_audit_workouts_func();


--
-- TOC entry 4928 (class 2620 OID 16481)
-- Name: workouts trg_update_last_workout; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER trg_update_last_workout AFTER INSERT OR UPDATE ON public.workouts FOR EACH ROW EXECUTE FUNCTION public.trg_update_last_workout_func();


--
-- TOC entry 4929 (class 2620 OID 16479)
-- Name: workout_exercises trg_validate_workout_exercise; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER trg_validate_workout_exercise BEFORE INSERT OR UPDATE ON public.workout_exercises FOR EACH ROW EXECUTE FUNCTION public.trg_validate_workout_exercise_func();


--
-- TOC entry 4925 (class 2606 OID 16458)
-- Name: workout_exercises workout_exercises_exercise_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.workout_exercises
    ADD CONSTRAINT workout_exercises_exercise_id_fkey FOREIGN KEY (exercise_id) REFERENCES public.exercises(id);


--
-- TOC entry 4926 (class 2606 OID 16453)
-- Name: workout_exercises workout_exercises_workout_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.workout_exercises
    ADD CONSTRAINT workout_exercises_workout_id_fkey FOREIGN KEY (workout_id) REFERENCES public.workouts(id) ON DELETE CASCADE;


--
-- TOC entry 4924 (class 2606 OID 16432)
-- Name: workouts workouts_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.workouts
    ADD CONSTRAINT workouts_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


-- Completed on 2026-06-05 00:32:18

--
-- PostgreSQL database dump complete
--

\unrestrict s1befEqeayWcCs6C4YcLYSP8W63TwziGahNwKoq6rG3dJ5jYGSh95ycEFqKk3D9

