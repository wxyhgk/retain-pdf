//! 解开 HTML 的 `&…;`，只为了看图注开头是「表」还是「图」。
//!
//! 和 `html.unescape` 比，少收了 1400 多个带分号的数学、箭头符号：它们不是字母、数字、空白，解不解开都不影响按词匹配。
//! 空白一律写成空格，反正后面要合并空白。
use retainpdf_regex::regex;

/// 不带分号也认的老名字。
const LEGACY: &str = "\
     ,AElig=Æ,AMP=&,Aacute=Á,Acirc=Â,Agrave=À,Aring=Å,Atilde=Ã,Auml=Ä,COPY=©,Ccedil=Ç,ETH=Ð,Eacute=É,Ecirc=Ê,\
     Egrave=È,Euml=Ë,GT=>,Iacute=Í,Icirc=Î,Igrave=Ì,Iuml=Ï,LT=<,Ntilde=Ñ,Oacute=Ó,Ocirc=Ô,Ograve=Ò,Oslash=Ø,\
     Otilde=Õ,Ouml=Ö,QUOT=\u{22},REG=®,THORN=Þ,Uacute=Ú,Ucirc=Û,Ugrave=Ù,Uuml=Ü,Yacute=Ý,aacute=á,acirc=â,\
     acute=´,aelig=æ,agrave=à,amp=&,aring=å,atilde=ã,auml=ä,brvbar=¦,ccedil=ç,cedil=¸,cent=¢,copy=©,curren=¤,\
     deg=°,divide=÷,eacute=é,ecirc=ê,egrave=è,eth=ð,euml=ë,frac12=½,frac14=¼,frac34=¾,gt=>,iacute=í,icirc=î,\
     iexcl=¡,igrave=ì,iquest=¿,iuml=ï,laquo=«,lt=<,macr=¯,micro=µ,middot=·,nbsp=\u{20},not=¬,ntilde=ñ,\
     oacute=ó,ocirc=ô,ograve=ò,ordf=ª,ordm=º,oslash=ø,otilde=õ,ouml=ö,para=¶,plusmn=±,pound=£,quot=\u{22},\
     raquo=»,reg=®,sect=§,shy=\u{ad},sup1=¹,sup2=²,sup3=³,szlig=ß,thorn=þ,times=×,uacute=ú,ucirc=û,ugrave=ù,\
     uml=¨,uuml=ü,yacute=ý,yen=¥,yuml=ÿ,";

/// 必须带分号的名字里，解出来是字母、数字、空白或 ASCII 符号的。
const WITH_SEMICOLON: &str = "\
     ,Abreve=Ă,Acy=А,Afr=𝔄,Alpha=Α,Amacr=Ā,Aogon=Ą,Aopf=𝔸,Ascr=𝒜,Bcy=Б,Bernoullis=ℬ,Beta=Β,Bfr=𝔅,Bopf=𝔹,\
     Bscr=ℬ,CHcy=Ч,Cacute=Ć,CapitalDifferentialD=ⅅ,Cayleys=ℭ,Ccaron=Č,Ccirc=Ĉ,Cdot=Ċ,Cfr=ℭ,Chi=Χ,Copf=ℂ,\
     Cscr=𝒞,DD=ⅅ,DJcy=Ђ,DScy=Ѕ,DZcy=Џ,Dcaron=Ď,Dcy=Д,Delta=Δ,Dfr=𝔇,DiacriticalGrave=`,DifferentialD=ⅆ,Dopf=𝔻,\
     Dscr=𝒟,Dstrok=Đ,ENG=Ŋ,Ecaron=Ě,Ecy=Э,Edot=Ė,Efr=𝔈,Emacr=Ē,Eogon=Ę,Eopf=𝔼,Epsilon=Ε,Escr=ℰ,Eta=Η,\
     ExponentialE=ⅇ,Fcy=Ф,Ffr=𝔉,Fopf=𝔽,Fouriertrf=ℱ,Fscr=ℱ,GJcy=Ѓ,Gamma=Γ,Gammad=Ϝ,Gbreve=Ğ,Gcedil=Ģ,Gcirc=Ĝ,\
     Gcy=Г,Gdot=Ġ,Gfr=𝔊,Gopf=𝔾,Gscr=𝒢,HARDcy=Ъ,Hacek=ˇ,Hat=^,Hcirc=Ĥ,Hfr=ℌ,HilbertSpace=ℋ,Hopf=ℍ,Hscr=ℋ,\
     Hstrok=Ħ,IEcy=Е,IJlig=Ĳ,IOcy=Ё,Icy=И,Idot=İ,Ifr=ℑ,Im=ℑ,Imacr=Ī,ImaginaryI=ⅈ,Iogon=Į,Iopf=𝕀,Iota=Ι,\
     Iscr=ℐ,Itilde=Ĩ,Iukcy=І,Jcirc=Ĵ,Jcy=Й,Jfr=𝔍,Jopf=𝕁,Jscr=𝒥,Jsercy=Ј,Jukcy=Є,KHcy=Х,KJcy=Ќ,Kappa=Κ,\
     Kcedil=Ķ,Kcy=К,Kfr=𝔎,Kopf=𝕂,Kscr=𝒦,LJcy=Љ,Lacute=Ĺ,Lambda=Λ,Laplacetrf=ℒ,Lcaron=Ľ,Lcedil=Ļ,Lcy=Л,Lfr=𝔏,\
     Lmidot=Ŀ,Lopf=𝕃,Lscr=ℒ,Lstrok=Ł,Mcy=М,MediumSpace=\u{20},Mellintrf=ℳ,Mfr=𝔐,Mopf=𝕄,Mscr=ℳ,Mu=Μ,NJcy=Њ,\
     Nacute=Ń,Ncaron=Ň,Ncedil=Ņ,Ncy=Н,NewLine=\u{20},Nfr=𝔑,NonBreakingSpace=\u{20},Nopf=ℕ,Nscr=𝒩,Nu=Ν,\
     OElig=Œ,Ocy=О,Odblac=Ő,Ofr=𝔒,Omacr=Ō,Omega=Ω,Omicron=Ο,Oopf=𝕆,Oscr=𝒪,Pcy=П,Pfr=𝔓,Phi=Φ,Pi=Π,\
     Poincareplane=ℌ,Popf=ℙ,Pscr=𝒫,Psi=Ψ,Qfr=𝔔,Qopf=ℚ,Qscr=𝒬,Racute=Ŕ,Rcaron=Ř,Rcedil=Ŗ,Rcy=Р,Re=ℜ,Rfr=ℜ,\
     Rho=Ρ,Ropf=ℝ,Rscr=ℛ,SHCHcy=Щ,SHcy=Ш,SOFTcy=Ь,Sacute=Ś,Scaron=Š,Scedil=Ş,Scirc=Ŝ,Scy=С,Sfr=𝔖,Sigma=Σ,\
     Sopf=𝕊,Sscr=𝒮,TSHcy=Ћ,TScy=Ц,Tab=\u{20},Tau=Τ,Tcaron=Ť,Tcedil=Ţ,Tcy=Т,Tfr=𝔗,Theta=Θ,ThickSpace=\u{20},\
     ThinSpace=\u{20},Topf=𝕋,Tscr=𝒯,Tstrok=Ŧ,Ubrcy=Ў,Ubreve=Ŭ,Ucy=У,Udblac=Ű,Ufr=𝔘,Umacr=Ū,UnderBar=_,\
     Uogon=Ų,Uopf=𝕌,Upsi=ϒ,Upsilon=Υ,Uring=Ů,Uscr=𝒰,Utilde=Ũ,Vcy=В,VerticalLine=|,VeryThinSpace=\u{20},Vfr=𝔙,\
     Vopf=𝕍,Vscr=𝒱,Wcirc=Ŵ,Wfr=𝔚,Wopf=𝕎,Wscr=𝒲,Xfr=𝔛,Xi=Ξ,Xopf=𝕏,Xscr=𝒳,YAcy=Я,YIcy=Ї,YUcy=Ю,Ycirc=Ŷ,Ycy=Ы,\
     Yfr=𝔜,Yopf=𝕐,Yscr=𝒴,Yuml=Ÿ,ZHcy=Ж,Zacute=Ź,Zcaron=Ž,Zcy=З,Zdot=Ż,Zeta=Ζ,Zfr=ℨ,Zopf=ℤ,Zscr=𝒵,abreve=ă,\
     acy=а,afr=𝔞,alefsym=ℵ,aleph=ℵ,alpha=α,amacr=ā,angst=Å,aogon=ą,aopf=𝕒,apos=',ascr=𝒶,ast=*,bcy=б,bernou=ℬ,\
     beta=β,beth=ℶ,bfr=𝔟,bne==⃥,bopf=𝕓,bscr=𝒷,bsol=\u{5c},cacute=ć,caron=ˇ,ccaron=č,ccirc=ĉ,cdot=ċ,cfr=𝔠,\
     chcy=ч,chi=χ,circ=ˆ,colon=:,comma=\u{2c},commat=@,complexes=ℂ,copf=𝕔,cscr=𝒸,daleth=ℸ,dcaron=ď,dcy=д,\
     dd=ⅆ,delta=δ,dfr=𝔡,digamma=ϝ,djcy=ђ,dollar=$,dopf=𝕕,dscr=𝒹,dscy=ѕ,dstrok=đ,dzcy=џ,ecaron=ě,ecy=э,edot=ė,\
     ee=ⅇ,efr=𝔢,ell=ℓ,emacr=ē,emsp=\u{20},emsp13=\u{20},emsp14=\u{20},eng=ŋ,ensp=\u{20},eogon=ę,eopf=𝕖,\
     epsi=ε,epsilon=ε,epsiv=ϵ,equals==,escr=ℯ,eta=η,excl=!,expectation=ℰ,exponentiale=ⅇ,fcy=ф,ffilig=ﬃ,\
     fflig=ﬀ,ffllig=ﬄ,ffr=𝔣,filig=ﬁ,fjlig=fj,fllig=ﬂ,fnof=ƒ,fopf=𝕗,frac13=⅓,frac15=⅕,frac16=⅙,frac18=⅛,\
     frac23=⅔,frac25=⅖,frac35=⅗,frac38=⅜,frac45=⅘,frac56=⅚,frac58=⅝,frac78=⅞,fscr=𝒻,gacute=ǵ,gamma=γ,\
     gammad=ϝ,gbreve=ğ,gcirc=ĝ,gcy=г,gdot=ġ,gfr=𝔤,gimel=ℷ,gjcy=ѓ,gopf=𝕘,grave=`,gscr=ℊ,hairsp=\u{20},half=½,\
     hamilt=ℋ,hardcy=ъ,hbar=ℏ,hcirc=ĥ,hfr=𝔥,hopf=𝕙,hscr=𝒽,hslash=ℏ,hstrok=ħ,icy=и,iecy=е,ifr=𝔦,ii=ⅈ,ijlig=ĳ,\
     imacr=ī,image=ℑ,imagline=ℐ,imagpart=ℑ,imath=ı,imped=Ƶ,inodot=ı,integers=ℤ,iocy=ё,iogon=į,iopf=𝕚,iota=ι,\
     iscr=𝒾,itilde=ĩ,iukcy=і,jcirc=ĵ,jcy=й,jfr=𝔧,jmath=ȷ,jopf=𝕛,jscr=𝒿,jsercy=ј,jukcy=є,kappa=κ,kappav=ϰ,\
     kcedil=ķ,kcy=к,kfr=𝔨,kgreen=ĸ,khcy=х,kjcy=ќ,kopf=𝕜,kscr=𝓀,lacute=ĺ,lagran=ℒ,lambda=λ,lbrace={,lbrack=[,\
     lcaron=ľ,lcedil=ļ,lcub={,lcy=л,lfr=𝔩,ljcy=љ,lmidot=ŀ,lopf=𝕝,lowbar=_,lpar=(,lscr=𝓁,lsqb=[,lstrok=ł,\
     mcy=м,mfr=𝔪,midast=*,mopf=𝕞,mscr=𝓂,mu=μ,nacute=ń,napos=ŉ,naturals=ℕ,ncaron=ň,ncedil=ņ,ncy=н,nfr=𝔫,\
     njcy=њ,nopf=𝕟,nscr=𝓃,nu=ν,num=#,numsp=\u{20},nvgt=>⃒,nvlt=<⃒,ocy=о,odblac=ő,oelig=œ,ofr=𝔬,ohm=Ω,omacr=ō,\
     omega=ω,omicron=ο,oopf=𝕠,order=ℴ,orderof=ℴ,oscr=ℴ,pcy=п,percnt=%,period=.,pfr=𝔭,phi=φ,phiv=ϕ,phmmat=ℳ,\
     pi=π,piv=ϖ,planck=ℏ,planckh=ℎ,plankv=ℏ,plus=+,popf=𝕡,primes=ℙ,pscr=𝓅,psi=ψ,puncsp=\u{20},qfr=𝔮,qopf=𝕢,\
     qscr=𝓆,quaternions=ℍ,quest=?,racute=ŕ,rationals=ℚ,rbrace=},rbrack=],rcaron=ř,rcedil=ŗ,rcub=},rcy=р,\
     real=ℜ,realine=ℛ,realpart=ℜ,reals=ℝ,rfr=𝔯,rho=ρ,rhov=ϱ,ropf=𝕣,rpar=),rscr=𝓇,rsqb=],sacute=ś,scaron=š,\
     scedil=ş,scirc=ŝ,scy=с,semi=;,sfr=𝔰,shchcy=щ,shcy=ш,sigma=σ,sigmaf=ς,sigmav=ς,softcy=ь,sol=/,sopf=𝕤,\
     sscr=𝓈,straightepsilon=ϵ,straightphi=ϕ,tau=τ,tcaron=ť,tcedil=ţ,tcy=т,tfr=𝔱,theta=θ,thetasym=ϑ,thetav=ϑ,\
     thinsp=\u{20},topf=𝕥,tscr=𝓉,tscy=ц,tshcy=ћ,tstrok=ŧ,ubrcy=ў,ubreve=ŭ,ucy=у,udblac=ű,ufr=𝔲,umacr=ū,\
     uogon=ų,uopf=𝕦,upsi=υ,upsih=ϒ,upsilon=υ,uring=ů,uscr=𝓊,utilde=ũ,varepsilon=ϵ,varkappa=ϰ,varphi=ϕ,\
     varpi=ϖ,varrho=ϱ,varsigma=ς,vartheta=ϑ,vcy=в,verbar=|,vert=|,vfr=𝔳,vopf=𝕧,vscr=𝓋,wcirc=ŵ,wfr=𝔴,wopf=𝕨,\
     wscr=𝓌,xfr=𝔵,xi=ξ,xopf=𝕩,xscr=𝓍,yacy=я,ycirc=ŷ,ycy=ы,yfr=𝔶,yicy=ї,yopf=𝕪,yscr=𝓎,yucy=ю,zacute=ź,\
     zcaron=ž,zcy=з,zdot=ż,zeetrf=ℨ,zeta=ζ,zfr=𝔷,zhcy=ж,zopf=𝕫,zscr=𝓏,";

fn lookup<'t>(table: &'t str, name: &str) -> Option<&'t str> {
    let start = table.find(&format!(",{name}="))? + name.len() + 2;
    let end = table[start..].find(',')?;
    Some(if end == 0 { "," } else { &table[start..start + end] })
}

/// `&…;` 里面的部分（可能没有结尾的分号）换成什么。
fn replacement(reference: &str) -> String {
    if let Some(number) = reference.strip_prefix('#') {
        return from_number(number.trim_end_matches(';'));
    }
    let name = reference.trim_end_matches(';');
    if let Some(value) = lookup(LEGACY, name) {
        return value.into();
    }
    if let Some(value) = lookup(WITH_SEMICOLON, name).filter(|_| reference.ends_with(';')) {
        return value.into();
    }
    // 没有这个名字：认最长的那个老名字，后面的照写。
    let cut = |end: usize| Some((lookup(LEGACY, reference.get(..end)?)?, &reference[end..]));
    match (2..reference.len()).rev().find_map(cut) {
        Some((value, rest)) => format!("{value}{rest}"),
        None => format!("&{reference}"),
    }
}

fn from_number(number: &str) -> String {
    let code = match number.strip_prefix(['x', 'X']) {
        Some(hex) => u32::from_str_radix(hex, 16),
        None => number.parse(),
    };
    // 0x80 到 0x9F 按 Windows-1252 解。
    const WINDOWS: [char; 32] = [
        '€', '\u{81}', '‚', 'ƒ', '„', '…', '†', '‡', 'ˆ', '‰', 'Š', '‹', 'Œ', '\u{8d}', 'Ž', '\u{8f}', '\u{90}', '‘',
        '’', '“', '”', '•', '–', '—', '˜', '™', 'š', '›', 'œ', '\u{9d}', 'ž', 'Ÿ',
    ];
    match code {
        Ok(0) | Err(_) => '\u{fffd}'.into(),
        Ok(code @ 0x80..=0x9f) => WINDOWS[code as usize - 0x80].into(),
        // 不许用的控制符和非字符：整个去掉。
        Ok(0x1..=0x8 | 0xb | 0xe..=0x1f | 0x7f | 0xfdd0..=0xfdef) => String::new(),
        Ok(code) if code <= 0x10_ffff && code & 0xfffe == 0xfffe => String::new(),
        Ok(code) => char::from_u32(code).unwrap_or('\u{fffd}').into(),
    }
}

pub(crate) fn unescape(text: &str) -> crate::py::Result<String> {
    if !text.contains('&') {
        return Ok(text.into());
    }
    let reference = regex!(r"&(#[0-9]+;?|#[xX][0-9a-fA-F]+;?|[^\t\n\f <&#;]{1,32};?)");
    Ok(reference.sub_with(text, 0, |found| replacement(found.group(1).unwrap_or_default()))?)
}
