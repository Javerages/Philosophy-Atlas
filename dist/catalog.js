const catalogSections = [
  [
    'Metaphysics',
    [
      [
        'Free will',
        'The capacity to choose and act freely.',
        'Augustine, Thomas Aquinas, Harry Frankfurt'
      ],
      [
        'Determinism',
        'The view that prior conditions and the laws of nature fix what happens next.',
        'Baruch Spinoza, Pierre-Simon Laplace'
      ],
      [
        'Compatibilism',
        'The view that free will and determinism can coexist.',
        'Thomas Hobbes, David Hume, P. F. Strawson'
      ],
      [
        'Libertarian free will',
        'The view that people act freely in a way that is incompatible with determinism.',
        'Roderick Chisholm, Robert Kane'
      ],
      [
        'Hard determinism',
        'The view that determinism is true and rules out free will.',
        'Baron d’Holbach, Derk Pereboom’s hard incompatibilist debate'
      ],
      [
        'Materialism',
        'The view that reality is fundamentally material or physical.',
        'Democritus, Epicurus, Thomas Hobbes'
      ],
      [
        'Idealism',
        'A family of views that give mind or experience a fundamental role in reality.',
        'George Berkeley, Immanuel Kant, German Idealism'
      ],
      [
        'Realism about universals',
        'The view that repeatable properties or kinds exist.',
        'Plato, Aristotle, D. M. Armstrong'
      ],
      [
        'Nominalism',
        'A family of views that reject universals as entities shared by particulars.',
        'William of Ockham, Nelson Goodman'
      ],
      [
        'Personal identity',
        'What makes someone the same person across time.',
        'John Locke, Derek Parfit'
      ]
    ]
  ],
  [
    'Epistemology',
    [
      [
        'Empiricism',
        'The view that experience is a central source of knowledge.',
        'John Locke, George Berkeley, David Hume'
      ],
      [
        'Rationalism',
        'A family of views that grant reason an independent role in acquiring knowledge.',
        'René Descartes, Baruch Spinoza, G. W. Leibniz'
      ],
      [
        'Skepticism',
        'A challenge to claims of knowledge or justification in a domain.',
        'Pyrrho, Sextus Empiricus, René Descartes'
      ],
      [
        'Fallibilism',
        'The view that knowing or having justification need not require certainty.',
        'Charles S. Peirce, Karl Popper'
      ],
      [
        'Foundationalism',
        'The view that some justified beliefs support others without deriving all their support from other beliefs.',
        'René Descartes, Roderick Chisholm'
      ],
      [
        'Coherentism',
        'The view that justification depends on how beliefs fit together.',
        'Laurence BonJour, Keith Lehrer'
      ],
      [
        'Reliabilism',
        'The view that justification or knowledge depends in part on reliable belief-forming processes.',
        'Alvin Goldman'
      ],
      [
        'Testimony',
        'Knowledge or justification acquired through what other people tell us.',
        'C. A. J. Coady, Jennifer Lackey'
      ],
      [
        'Epistemic injustice',
        'Wronging someone in their capacity as a knower.',
        'Miranda Fricker, José Medina'
      ],
      [
        'Intellectual humility',
        'Recognizing and taking seriously the limits of one’s own knowledge.',
        'Socratic philosophy, contemporary virtue epistemology'
      ]
    ]
  ],
  [
    'Ethics',
    [
      [
        'Consequentialism',
        'A family of theories that assess right action by its consequences.',
        'G. E. Moore, J. J. C. Smart'
      ],
      [
        'Utilitarianism',
        'A consequentialist family that evaluates outcomes by overall well-being.',
        'Jeremy Bentham, John Stuart Mill, Henry Sidgwick'
      ],
      [
        'Deontology',
        'A family of theories in which duties, rights, or constraints can determine what is permissible.',
        'Immanuel Kant, W. D. Ross'
      ],
      [
        'Duty ethics',
        'A common name for approaches that ground morality in duties, especially deontology.',
        'Immanuel Kant, Kantian ethics'
      ],
      [
        'Virtue ethics',
        'An approach that centers character and virtues in moral life.',
        'Aristotle, Elizabeth Anscombe, Philippa Foot'
      ],
      [
        'Care ethics',
        'An approach that centers relationships, dependency, and responsiveness to others.',
        'Carol Gilligan, Nel Noddings, Virginia Held'
      ],
      [
        'Moral responsibility',
        'Being appropriately held accountable for actions or omissions.',
        'P. F. Strawson, Harry Frankfurt'
      ],
      [
        'Moral realism',
        'The view that at least some moral claims are true in virtue of moral facts.',
        'G. E. Moore, Peter Railton'
      ],
      [
        'Moral relativism',
        'The view that moral truth or justification depends on a framework such as a culture.',
        'Gilbert Harman, David Wong'
      ],
      [
        'Eudaimonia',
        'Flourishing or living well across a life, especially in ancient Greek ethics.',
        'Aristotle, ancient Greek virtue ethics'
      ]
    ]
  ],
  [
    'Political philosophy',
    [
      [
        'Justice',
        'What people are owed and what makes social institutions fair.',
        'Plato, Aristotle, John Rawls'
      ],
      [
        'Social contract',
        'A model that explains political authority or moral rules through agreement.',
        'Thomas Hobbes, John Locke, Jean-Jacques Rousseau'
      ],
      [
        'Liberalism',
        'A broad tradition that gives individual freedom and rights a central political role.',
        'John Locke, John Stuart Mill, John Rawls'
      ],
      [
        'Communitarianism',
        'A family of views emphasizing the role of communities in shaping persons and values.',
        'Michael Sandel, Charles Taylor, Michael Walzer'
      ],
      [
        'Egalitarianism',
        'A family of views that treats some form of equality as a political or moral ideal.',
        'John Rawls, Ronald Dworkin, G. A. Cohen'
      ],
      [
        'Distributive justice',
        'Principles for allocating the benefits and burdens of social life.',
        'John Rawls, Robert Nozick, Amartya Sen'
      ],
      [
        'Civil disobedience',
        'A principled breach of law undertaken to challenge a law or policy.',
        'Henry David Thoreau, Mahatma Gandhi, Martin Luther King Jr.'
      ],
      [
        'Non-domination',
        'Freedom understood as independence from another party’s arbitrary power.',
        'Philip Pettit, Quentin Skinner, civic republicanism'
      ],
      [
        'Veil of ignorance',
        'A thought experiment in which people choose principles without knowing their place in society.',
        'John Rawls'
      ],
      [
        'Capabilities approach',
        'An approach to justice and well-being focused on what people are effectively able to do and be.',
        'Amartya Sen, Martha Nussbaum'
      ]
    ]
  ],
  [
    'Mind and experience',
    [
      [
        'Consciousness',
        'Subjective awareness or the presence of experience.',
        'Thomas Nagel, David Chalmers'
      ],
      [
        'Qualia',
        'The felt qualities of experiences, such as what redness looks like.',
        'C. I. Lewis, Frank Jackson, Ned Block'
      ],
      [
        'Mind–body dualism',
        'The view that mental reality is fundamentally distinct from physical reality.',
        'René Descartes, Cartesian dualism'
      ],
      [
        'Physicalism',
        'The view that everything is physical or depends wholly on the physical.',
        'J. J. C. Smart, David Armstrong, David Lewis'
      ],
      [
        'Functionalism',
        'The view that mental states are characterized by their causal roles.',
        'Hilary Putnam, Jerry Fodor'
      ],
      [
        'Panpsychism',
        'A family of views that treat mentality or experience as fundamental and widespread.',
        'Galen Strawson, Philip Goff'
      ],
      [
        'Intentionality',
        'The directedness or aboutness of mental states.',
        'Franz Brentano, Edmund Husserl'
      ],
      [
        'Embodied cognition',
        'The view that the body and its interactions help shape cognition.',
        'Maurice Merleau-Ponty, Francisco Varela, Evan Thompson'
      ],
      [
        'Extended mind',
        'The view that some processes outside the brain and body can constitute part of cognition.',
        'Andy Clark, David Chalmers'
      ],
      [
        'Phenomenology',
        'A tradition that investigates the structures of lived experience.',
        'Edmund Husserl, Martin Heidegger, Maurice Merleau-Ponty'
      ]
    ]
  ],
  [
    'Language and logic',
    [
      [
        'Meaning as use',
        'The idea that how expressions are used in practices helps constitute their meaning.',
        'Ludwig Wittgenstein, ordinary language philosophy'
      ],
      [
        'Reference',
        'The relation between an expression and what it picks out.',
        'Gottlob Frege, Bertrand Russell, Saul Kripke'
      ],
      [
        'Speech acts',
        'Actions performed through speech, such as promising or warning.',
        'J. L. Austin, John Searle'
      ],
      [
        'Implicature',
        'What an utterance communicates beyond what it explicitly says.',
        'H. P. Grice'
      ],
      [
        'Truth conditions',
        'The circumstances in which a statement would be true.',
        'Gottlob Frege, Donald Davidson'
      ],
      [
        'Correspondence theory of truth',
        'The view that truth involves agreement with facts or reality.',
        'Bertrand Russell, G. E. Moore'
      ],
      [
        'Coherence theory of truth',
        'The view that truth consists in coherence within a system of propositions.',
        'F. H. Bradley, Brand Blanshard'
      ],
      [
        'Validity',
        'The property of an argument whose premises cannot all be true while its conclusion is false.',
        'Aristotle, Alfred Tarski, modern deductive logic'
      ],
      [
        'Soundness',
        'The property of a deductively valid argument with true premises.',
        'Aristotelian logic, modern deductive logic'
      ],
      [
        'Paradox',
        'A puzzling argument or claim that seems to lead from plausible assumptions to an unacceptable result.',
        'Eubulides, Bertrand Russell, Alfred Tarski'
      ]
    ]
  ],
  [
    'Science and reality',
    [
      [
        'Scientific realism',
        'The view that successful scientific theories can yield knowledge of unobservable reality.',
        'Hilary Putnam, Richard Boyd, Stathis Psillos'
      ],
      [
        'Instrumentalism',
        'The view that theories can be treated as tools for prediction or organization of observations.',
        'Pierre Duhem, instrumentalism in philosophy of science'
      ],
      [
        'Falsifiability',
        'The property of permitting some possible observation that would count against a claim.',
        'Karl Popper, critical rationalism'
      ],
      [
        'Underdetermination',
        'The possibility that available evidence supports more than one incompatible theory.',
        'Pierre Duhem, W. V. O. Quine'
      ],
      [
        'Induction',
        'Reasoning that extends beyond observed cases to generalizations or predictions.',
        'David Hume, John Stuart Mill, Nelson Goodman'
      ],
      [
        'Abduction',
        'Reasoning to a proposed explanation, often by comparing explanatory candidates.',
        'Charles S. Peirce, Gilbert Harman, Peter Lipton'
      ],
      [
        'Reductionism',
        'A family of views that explain higher-level phenomena in terms of more basic constituents or processes.',
        'Ernest Nagel, Paul Churchland, Patricia Churchland'
      ],
      [
        'Emergence',
        'The appearance of higher-level properties or patterns arising from lower-level interactions.',
        'C. D. Broad, British emergentism'
      ],
      [
        'Paradigm shift',
        'A transformation in the framework organizing inquiry in a scientific community.',
        'Thomas Kuhn'
      ],
      [
        'Scientific model',
        'A simplified representation used to investigate, explain, or predict phenomena.',
        'Mary Morgan, Margaret Morrison, Nancy Cartwright'
      ]
    ]
  ],
  [
    'Self and meaning',
    [
      [
        'Existentialism',
        'A family of approaches centered on situated existence, freedom, and responsibility.',
        'Søren Kierkegaard, Jean-Paul Sartre, Simone de Beauvoir'
      ],
      [
        'Absurdism',
        'An approach centered on the tension between the search for meaning and the world’s silence.',
        'Albert Camus'
      ],
      [
        'Existential nihilism',
        'The view that life has no inherent meaning or purpose.',
        'Friedrich Nietzsche’s critique of nihilism, existential philosophy'
      ],
      [
        'Authenticity',
        'Owning one’s choices and commitments in light of one’s situation.',
        'Søren Kierkegaard, Martin Heidegger, Jean-Paul Sartre'
      ],
      [
        'Alienation',
        'Estrangement from oneself, one’s activity, other people, or social life.',
        'G. W. F. Hegel, Karl Marx'
      ],
      [
        'Stoicism',
        'An ancient philosophy that centers virtue and careful judgment about what is within our power.',
        'Zeno of Citium, Epictetus, Seneca, Marcus Aurelius'
      ],
      [
        'Apatheia',
        'In Stoicism, freedom from disruptive passions rooted in mistaken judgments.',
        'Chrysippus, Epictetus, Stoicism'
      ],
      [
        'No-self',
        'Buddhist teachings challenging the idea of a permanent, independent self.',
        'Early Buddhism, Theravāda, Nāgārjuna'
      ],
      [
        'Dependent origination',
        'The Buddhist teaching that phenomena arise in dependence on conditions.',
        'Early Buddhism, Nāgārjuna, Madhyamaka'
      ],
      [
        'Impermanence',
        'The view that conditioned things arise and pass away.',
        'Early Buddhism, Theravāda'
      ]
    ]
  ],
  [
    'Aesthetics',
    [
      [
        'Beauty',
        'A value often associated with experiences of pleasure, admiration, or harmony.',
        'Plato, David Hume, Immanuel Kant'
      ],
      [
        'The sublime',
        'An aesthetic experience of overwhelming magnitude, power, or vastness.',
        'Pseudo-Longinus, Edmund Burke, Immanuel Kant'
      ],
      [
        'Aesthetic judgment',
        'An evaluation of an object or experience in aesthetic terms.',
        'David Hume, Immanuel Kant'
      ],
      [
        'Disinterested pleasure',
        'Enjoyment independent of a desire to possess or use the object.',
        'Immanuel Kant, Kantian aesthetics'
      ],
      [
        'Mimesis',
        'Imitation or representation in art and literature.',
        'Plato, Aristotle'
      ],
      [
        'Expression theory of art',
        'A family of accounts that ground art in the expression of feelings or experience.',
        'Leo Tolstoy, R. G. Collingwood'
      ],
      [
        'Formalism in art',
        'An approach that emphasizes an artwork’s perceptible organization, such as composition and rhythm.',
        'Clive Bell, Roger Fry'
      ],
      [
        'Institutional theory of art',
        'An account of art that emphasizes its status within practices of the artworld.',
        'Arthur Danto, George Dickie'
      ],
      [
        'Aesthetic experience',
        'An experience marked by attention to aesthetic features or qualities.',
        'John Dewey, Monroe Beardsley'
      ],
      [
        'Taste',
        'A capacity or disposition to appreciate and judge aesthetic qualities.',
        'David Hume, Immanuel Kant'
      ]
    ]
  ],
  [
    'World and society',
    [
      [
        'Anthropocentrism',
        'Giving human interests or perspectives central weight in evaluations of the world.',
        'Human-centered environmental ethics, Bryan Norton’s weak anthropocentrism'
      ],
      [
        'Ecocentrism',
        'Giving ecological communities or systems intrinsic moral importance.',
        'Aldo Leopold, J. Baird Callicott'
      ],
      [
        'Deep ecology',
        'An environmental philosophy that emphasizes the intrinsic value of nonhuman life and ecological relations.',
        'Arne Næss, George Sessions'
      ],
      [
        'Environmental justice',
        'Fair treatment and meaningful participation in decisions about environmental harms and benefits.',
        'Robert Bullard, David Schlosberg'
      ],
      [
        'Intergenerational justice',
        'What present people owe to future generations and how burdens should be shared across time.',
        'John Rawls, Derek Parfit, Stephen Gardiner'
      ],
      [
        'Precautionary principle',
        'An approach that can justify preventive action when serious harm is plausible and evidence remains uncertain.',
        'Environmental ethics, Rio Declaration Principle 15'
      ],
      [
        'Social construction',
        'The idea that some categories, meanings, or institutions depend on social practices.',
        'Peter Berger, Thomas Luckmann, Ian Hacking'
      ],
      [
        'Recognition',
        'Acknowledging persons or groups in ways that affirm standing, rights, or identity.',
        'G. W. F. Hegel, Axel Honneth, Nancy Fraser'
      ],
      [
        'Commons',
        'A resource governed through shared rules and practices of a community.',
        'Elinor Ostrom, commons governance'
      ],
      [
        'Collective action',
        'Coordinated action by multiple people toward a shared aim.',
        'Mancur Olson, Elinor Ostrom'
      ]
    ]
  ]
];

const philosophyCatalog = catalogSections.flatMap(([category, entries]) =>
  entries.map(([name, detail, associated]) => ({
    name,
    category,
    detail,
    associated
  }))
);

// A fifth field denotes the result of a two-to-one synthesis.
const philosophyConnections = [
  [
    'Hard determinism',
    'Moral responsibility',
    'challenge',
    'Hard determinism challenges the idea that people deserve blame or punishment simply because they freely chose to act.'
  ],
  [
    'Idealism',
    'Phenomenology',
    'compatibility',
    'Husserl’s transcendental phenomenology connects the study of experience with a form of transcendental idealism.'
  ],
  [
    'Nominalism',
    'Reference',
    'application',
    'Nominalists can ask how general expressions work without assuming that those expressions refer to universals.'
  ],
  [
    'Rationalism',
    'Foundationalism',
    'compatibility',
    'Descartes’s project combines reliance on reason with a search for beliefs that can support the rest of his knowledge.'
  ],
  [
    'Coherentism',
    'Coherence theory of truth',
    'contrast',
    'Both appeal to coherence, but coherentism about justification asks what makes a belief reasonable, while a coherence theory of truth asks what makes it true.'
  ],
  [
    'Reliabilism',
    'Fallibilism',
    'compatibility',
    'A reliable process can sometimes produce a false belief, so reliability can support justification without guaranteeing truth.'
  ],
  [
    'Intellectual humility',
    'Testimony',
    'grounding',
    'Recognizing the limits of one’s own knowledge can help one take other people’s expertise seriously.'
  ],
  [
    'Duty ethics',
    'Consequentialism',
    'opposites',
    'Duty-based views can forbid an action even when it would produce better consequences.'
  ],
  [
    'Moral relativism',
    'Social construction',
    'contrast',
    'Social practices can shape which norms people accept. Whether moral truth itself varies with those practices is a further question.'
  ],
  [
    'Communitarianism',
    'Social construction',
    'application',
    'Communitarian accounts ask how shared practices and institutions shape individual identity and commitments.'
  ],
  [
    'Panpsychism',
    'Emergence',
    'compatibility',
    'Some panpsychists treat basic experience as fundamental and still need to explain how complex, unified consciousness arises.'
  ],
  [
    'Extended mind',
    'Functionalism',
    'compatibility',
    'If causal role helps determine what counts as a mental process, an external resource can sometimes fill that role.'
  ],
  [
    'Implicature',
    'Meaning as use',
    'application',
    'Implicature illustrates how context and conversational practice affect what a speaker communicates.'
  ],
  [
    'Soundness',
    'Truth conditions',
    'grounding',
    'Checking whether a deductive argument is sound requires checking the truth of its premises as well as its validity.'
  ],
  [
    'Paradox',
    'Truth conditions',
    'challenge',
    'The liar paradox challenges accounts of when sentences that speak about their own truth are true.'
  ],
  [
    'Reductionism',
    'Physicalism',
    'compatibility',
    'Some physicalists seek reductions to physical explanations. Other physicalists allow higher-level explanations to remain indispensable.'
  ],
  [
    'Paradigm shift',
    'Underdetermination',
    'shared-themes',
    'Evidence can leave room for rival frameworks. Kuhn also emphasizes that changes of paradigm can change standards of evaluation.'
  ],
  [
    'Existential nihilism',
    'Existentialism',
    'shared-themes',
    'Some existentialists ask how people can make commitments and find purpose without assuming life comes with an inherent meaning.'
  ],
  [
    'Apatheia',
    'Eudaimonia',
    'compatibility',
    'In Stoicism, freedom from disruptive passions can accompany the exercise of virtue that constitutes flourishing.'
  ],
  [
    'Impermanence',
    'No-self',
    'grounding',
    'Early Buddhist teachings describe the changing components of a person as unsuitable candidates for an enduring self.'
  ],
  [
    'The sublime',
    'Aesthetic experience',
    'scope',
    'The sublime is a kind of aesthetic experience in which overwhelming scale or power can matter more than harmony.'
  ],
  [
    'Mimesis',
    'Institutional theory of art',
    'contrast',
    'Representation concerns what a work does. The institutional account also asks how an object acquires the standing of an artwork.'
  ],
  [
    'Taste',
    'Disinterested pleasure',
    'shared-themes',
    'Kant connects judgments of taste to enjoyment independent of a desire to possess or use the object.'
  ],
  [
    'Anthropocentrism',
    'Deep ecology',
    'opposites',
    'Deep ecology rejects treating human interests as the sole basis for valuing nonhuman life.'
  ],
  [
    'Compatibilism',
    'Moral responsibility',
    'grounding',
    'Compatibilists can account for responsibility through capacities such as responding to reasons even if actions are determined.'
  ],
  [
    'Alienation',
    'Collective action',
    'grounding',
    'In some social theories, acting together can help people regain influence over institutions they experience as outside their control.'
  ],
  [
    'Libertarian free will',
    'Mind–body dualism',
    'grounding',
    'Some accounts of agent causation appeal to a distinction between the acting mind and physical events.'
  ],
  [
    'Realism about universals',
    'Scientific realism',
    'application',
    'Commitments to scientific kinds can raise the separate question of whether repeatable kinds exist.'
  ],
  [
    'Foundationalism',
    'Fallibilism',
    'compatibility',
    'Some foundationalists grant certain beliefs basic justification while allowing them to be mistaken.'
  ],
  [
    'Utilitarianism',
    'Egalitarianism',
    'compatibility',
    'Equal consideration of interests can coexist with utilitarian choices that produce unequal outcomes.'
  ],
  [
    'Moral realism',
    'Deontology',
    'compatibility',
    'A realist deontologist can hold that facts about duties make some actions wrong. Deontology also allows other metaethical views.'
  ],
  [
    'Non-domination',
    'Justice',
    'application',
    'Republican theories can evaluate institutions by how far they protect people from arbitrary power.'
  ],
  [
    'Consciousness',
    'Phenomenology',
    'application',
    'Phenomenology examines how conscious experience is structured from the first-person perspective.'
  ],
  [
    'Meaning as use',
    'Truth conditions',
    'contrast',
    'Theories of meaning differ on how to explain the relation between linguistic practices and what makes statements true.'
  ],
  [
    'Validity',
    'Truth conditions',
    'grounding',
    'A semantic account of validity checks whether any interpretation makes the premises true and the conclusion false.'
  ],
  [
    'Formalism in art',
    'Aesthetic judgment',
    'application',
    'A formalist evaluates aspects such as composition and rhythm as grounds for judgments about a work.'
  ],
  [
    'Ecocentrism',
    'Environmental justice',
    'shared-themes',
    'Environmental deliberation can consider harms to ecological systems alongside the distribution of risks among human communities.'
  ],
  [
    'Scientific model',
    'Environmental justice',
    'application',
    'Models of pollution exposure can help identify communities bearing disproportionate environmental burdens.'
  ],
  [
    'Free will',
    'Determinism',
    'opposites',
    'Incompatibilists argue that a determined act cannot be free in the relevant sense.'
  ],
  [
    'Free will',
    'Determinism',
    'synthesis',
    'Compatibilism reconciles freedom and determinism by locating freedom in how an action is produced.',
    'Compatibilism'
  ],
  [
    'Compatibilism',
    'Libertarian free will',
    'opposites',
    'They disagree on whether freedom is compatible with determinism.'
  ],
  [
    'Libertarian free will',
    'Hard determinism',
    'opposites',
    'Both are incompatibilist. They disagree on whether humans have free will.'
  ],
  [
    'Materialism',
    'Idealism',
    'opposites',
    'Many versions disagree over whether the physical or the mental is fundamental.'
  ],
  [
    'Materialism',
    'Physicalism',
    'shared-themes',
    'The names often overlap. Physicalism can include entities that modern physics describes without treating them as matter in an older sense.'
  ],
  [
    'Realism about universals',
    'Nominalism',
    'opposites',
    'They disagree on whether universals exist.'
  ],
  [
    'Personal identity',
    'Moral responsibility',
    'grounding',
    'Attributing responsibility for a past action can depend on who counts as the same agent over time.'
  ],
  [
    'Determinism',
    'Hard determinism',
    'scope',
    'Hard determinism adds an incompatibilist conclusion about freedom to the thesis of determinism.'
  ],
  [
    'Empiricism',
    'Rationalism',
    'opposites',
    'The traditions contrast on which kinds of knowledge, if any, are available independently of experience.'
  ],
  [
    'Empiricism',
    'Induction',
    'grounding',
    'Induction helps explain how observations can support claims about unobserved cases.'
  ],
  [
    'Skepticism',
    'Fallibilism',
    'challenge',
    'A fallibilist can answer a skeptical demand for certainty by arguing that knowledge allows some possibility of error.'
  ],
  [
    'Foundationalism',
    'Coherentism',
    'opposites',
    'They offer competing accounts of how justification is structured.'
  ],
  [
    'Reliabilism',
    'Testimony',
    'application',
    'A reliabilist can ask whether a chain of testimony reliably produces true beliefs.'
  ],
  [
    'Testimony',
    'Epistemic injustice',
    'application',
    'Testimonial injustice occurs when prejudice leads a hearer to give a speaker too little credibility.'
  ],
  [
    'Intellectual humility',
    'Fallibilism',
    'grounding',
    'Accepting that justified beliefs can be mistaken can encourage intellectual humility.'
  ],
  [
    'Epistemic injustice',
    'Recognition',
    'grounding',
    'Recognizing someone as a credible contributor can address some forms of exclusion from knowledge practices.'
  ],
  [
    'Skepticism',
    'Underdetermination',
    'challenge',
    'Evidence compatible with rival explanations can support a skeptical challenge to choosing among them.'
  ],
  [
    'Consequentialism',
    'Utilitarianism',
    'scope',
    'Utilitarianism is a form of consequentialism focused on overall well-being.'
  ],
  [
    'Consequentialism',
    'Deontology',
    'opposites',
    'They differ over whether consequences alone settle what actions are right.'
  ],
  [
    'Deontology',
    'Duty ethics',
    'equals',
    'Duty ethics is often used as another name for deontology.'
  ],
  [
    'Virtue ethics',
    'Eudaimonia',
    'grounding',
    'Aristotelian virtue ethics treats virtuous activity as central to living well.'
  ],
  [
    'Care ethics',
    'Virtue ethics',
    'shared-themes',
    'Both can emphasize moral perception and dispositions, with care ethics centering relationships and dependency.'
  ],
  [
    'Care ethics',
    'Environmental justice',
    'application',
    'Attention to dependency and care can reveal who absorbs the burdens of environmental harm.'
  ],
  [
    'Free will',
    'Moral responsibility',
    'grounding',
    'A central debate asks whether holding someone responsible requires them to have acted freely.'
  ],
  [
    'Moral realism',
    'Moral relativism',
    'contrast',
    'Many versions disagree about whether moral truths hold independently of a cultural or other framework.'
  ],
  [
    'Eudaimonia',
    'Capabilities approach',
    'influence',
    'Some accounts of capabilities draw on Aristotelian thinking about human flourishing.'
  ],
  [
    'Justice',
    'Distributive justice',
    'scope',
    'Distributive justice is the part of justice concerned with how benefits and burdens are allocated.'
  ],
  [
    'Justice',
    'Moral responsibility',
    'grounding',
    'Responsibility can matter to judgments about remedies, punishment, and accountability.'
  ],
  [
    'Social contract',
    'Veil of ignorance',
    'application',
    'Rawls uses the veil in a hypothetical contract procedure for choosing principles of justice.'
  ],
  [
    'Liberalism',
    'Communitarianism',
    'challenge',
    'Communitarian critiques challenge some liberal theories for understating how communities shape individuals.'
  ],
  [
    'Liberalism',
    'Non-domination',
    'contrast',
    'Republican freedom as non-domination is often compared with liberal accounts centered on noninterference.'
  ],
  [
    'Egalitarianism',
    'Distributive justice',
    'application',
    'Egalitarians ask which goods or opportunities should be distributed equally and why.'
  ],
  [
    'Capabilities approach',
    'Distributive justice',
    'application',
    'The capabilities approach evaluates distributions in terms of people’s real opportunities to act and live.'
  ],
  [
    'Civil disobedience',
    'Social contract',
    'challenge',
    'Political obligation raises the question of when defying a law can be justified.'
  ],
  [
    'Civil disobedience',
    'Collective action',
    'application',
    'Coordinated acts of defiance can make a shared objection visible and put pressure on institutions.'
  ],
  [
    'Consciousness',
    'Qualia',
    'scope',
    'Qualia name aspects of what conscious experiences feel like.'
  ],
  [
    'Mind–body dualism',
    'Physicalism',
    'opposites',
    'They disagree on whether the mental requires something fundamentally beyond the physical.'
  ],
  [
    'Physicalism',
    'Functionalism',
    'compatibility',
    'A functional account of mental states can be combined with physicalism if physical systems realize the roles.'
  ],
  [
    'Qualia',
    'Functionalism',
    'challenge',
    'Critics ask whether functional descriptions capture the felt qualities of experience.'
  ],
  [
    'Panpsychism',
    'Consciousness',
    'grounding',
    'Some panpsychists explain complex consciousness by appealing to more basic experiential properties.'
  ],
  [
    'Intentionality',
    'Phenomenology',
    'application',
    'Phenomenologists examine how experiences are directed toward objects or possibilities.'
  ],
  [
    'Embodied cognition',
    'Extended mind',
    'shared-themes',
    'Both challenge exclusively brain-bound models of cognition. The extended mind claim concerns what can constitute cognition.'
  ],
  [
    'Phenomenology',
    'Embodied cognition',
    'influence',
    'Phenomenological accounts of bodily experience have influenced some approaches to embodied cognition.'
  ],
  [
    'Personal identity',
    'No-self',
    'challenge',
    'No-self teachings challenge accounts of personal identity that rely on a permanent self.'
  ],
  [
    'Meaning as use',
    'Speech acts',
    'shared-themes',
    'Both approaches attend to what people do with language in practice.'
  ],
  [
    'Speech acts',
    'Implicature',
    'grounding',
    'What speakers imply can help listeners understand what action an utterance performs.'
  ],
  [
    'Reference',
    'Truth conditions',
    'grounding',
    'What the expressions in a statement pick out can affect when that statement is true.'
  ],
  [
    'Truth conditions',
    'Correspondence theory of truth',
    'application',
    'A correspondence theorist can describe truth conditions by specifying what the world must be like.'
  ],
  [
    'Correspondence theory of truth',
    'Coherence theory of truth',
    'opposites',
    'They offer rival accounts of what truth consists in.'
  ],
  [
    'Validity',
    'Soundness',
    'scope',
    'A deductive argument is sound when it is valid and its premises are true.'
  ],
  [
    'Validity',
    'Paradox',
    'challenge',
    'A paradox can prompt investigation of whether an initially persuasive inference is valid.'
  ],
  [
    'Reference',
    'Intentionality',
    'shared-themes',
    'Linguistic reference and mental intentionality both involve directedness, though they are distinct phenomena.'
  ],
  [
    'Scientific realism',
    'Instrumentalism',
    'opposites',
    'They contrast over whether successful theories should be believed as descriptions of unobservable reality.'
  ],
  [
    'Scientific realism',
    'Abduction',
    'application',
    'Some realists infer that theories succeed because they are approximately true.'
  ],
  [
    'Instrumentalism',
    'Scientific model',
    'application',
    'An instrumentalist can use a model for prediction while withholding belief in its underlying picture.'
  ],
  [
    'Falsifiability',
    'Underdetermination',
    'challenge',
    'When a prediction fails, the evidence can leave open whether to revise the main hypothesis or an auxiliary assumption.'
  ],
  [
    'Induction',
    'Falsifiability',
    'challenge',
    'Popper emphasizes exposure to refutation in response to the problem of inductively justifying universal laws.'
  ],
  [
    'Underdetermination',
    'Abduction',
    'grounding',
    'Abduction offers a way to compare theories that fit the same available observations.'
  ],
  [
    'Reductionism',
    'Emergence',
    'challenge',
    'Strong emergence challenges some reductionist explanations. Weaker forms can allow reduction.'
  ],
  [
    'Emergence',
    'Consciousness',
    'grounding',
    'Some accounts treat consciousness as a higher-level property arising from organized physical activity.'
  ],
  [
    'Paradigm shift',
    'Scientific model',
    'influence',
    'A shift in scientific framework can change which models and questions guide inquiry.'
  ],
  [
    'Existentialism',
    'Authenticity',
    'shared-themes',
    'Many existentialists ask what it means to own one’s choices under real constraints.'
  ],
  [
    'Existential nihilism',
    'Absurdism',
    'shared-themes',
    'Both engage with the absence of inherent meaning. Absurdism emphasizes the tension this creates for human striving.'
  ],
  [
    'Existentialism',
    'Absurdism',
    'shared-themes',
    'Both explore how to live when the world supplies no guaranteed purpose.'
  ],
  [
    'Alienation',
    'Authenticity',
    'challenge',
    'A person’s estrangement from their choices or work can obstruct efforts to live authentically.'
  ],
  [
    'Alienation',
    'Recognition',
    'grounding',
    'Some social theories describe failures of recognition as contributing to estrangement.'
  ],
  [
    'Stoicism',
    'Apatheia',
    'scope',
    'Apatheia is a Stoic ideal tied to examining and correcting the judgments behind passions.'
  ],
  [
    'Stoicism',
    'Eudaimonia',
    'grounding',
    'Stoics hold that virtue is sufficient for flourishing.'
  ],
  [
    'No-self',
    'Dependent origination',
    'grounding',
    'Dependent origination helps frame the person as a conditioned process without a permanent core.'
  ],
  [
    'Dependent origination',
    'Impermanence',
    'grounding',
    'Conditioned events change as the conditions that support them arise and cease.'
  ],
  [
    'Beauty',
    'The sublime',
    'contrast',
    'A classic distinction contrasts the attraction of beauty with the overwhelming scale or force of the sublime.'
  ],
  [
    'Beauty',
    'Aesthetic judgment',
    'application',
    'Calling something beautiful is one kind of aesthetic judgment.'
  ],
  [
    'Disinterested pleasure',
    'Aesthetic judgment',
    'grounding',
    'Kant links pure judgments of taste to a pleasure independent of wanting the object to exist for one’s purposes.'
  ],
  [
    'Aesthetic experience',
    'Disinterested pleasure',
    'grounding',
    'One influential account places disinterested attention at the center of some aesthetic experiences.'
  ],
  [
    'Taste',
    'Aesthetic judgment',
    'shared-themes',
    'A theory of taste asks how people form and assess judgments about aesthetic merit.'
  ],
  [
    'Mimesis',
    'Expression theory of art',
    'compatibility',
    'An artwork can represent something in the world and express a feeling through that representation.'
  ],
  [
    'Formalism in art',
    'Expression theory of art',
    'contrast',
    'They emphasize different explanatory features. Formal elements can also be a means of expression.'
  ],
  [
    'Institutional theory of art',
    'Social construction',
    'application',
    'The artworld account illustrates how status can depend on socially maintained practices.'
  ],
  [
    'Aesthetic experience',
    'Phenomenology',
    'application',
    'Phenomenology can investigate how artworks appear to and engage an experiencing subject.'
  ],
  [
    'Anthropocentrism',
    'Ecocentrism',
    'opposites',
    'They differ on whether ecological wholes have moral importance independently of human interests.'
  ],
  [
    'Ecocentrism',
    'Deep ecology',
    'shared-themes',
    'Deep ecology shares commitments to the value of nonhuman life and ecological relations.'
  ],
  [
    'Environmental justice',
    'Distributive justice',
    'scope',
    'Environmental justice examines who bears pollution and who benefits from environmental protection.'
  ],
  [
    'Environmental justice',
    'Recognition',
    'scope',
    'Environmental justice includes recognizing affected communities and their knowledge of local harms.'
  ],
  [
    'Intergenerational justice',
    'Precautionary principle',
    'grounding',
    'Precaution can protect future generations from harms whose severity is difficult to establish in advance.'
  ],
  [
    'Intergenerational justice',
    'Veil of ignorance',
    'application',
    'A hypothetical choice without knowing one’s generation can help test the fairness of rules across time.'
  ],
  [
    'Commons',
    'Collective action',
    'grounding',
    'Shared resources often depend on collective rulemaking, monitoring, and conflict resolution.'
  ],
  [
    'Commons',
    'Social construction',
    'grounding',
    'Communities give resources the status of a commons through rules, rights, and norms of access.'
  ],
  [
    'Precautionary principle',
    'Fallibilism',
    'grounding',
    'Decision-makers can act on serious risks while acknowledging that their evidence and judgments may be revised.'
  ]
].map(([a, b, type, note, result]) => ({ a, b, type, note, result }));
