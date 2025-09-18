function qs(param){
    const url = new URL(window.location.href);
    return url.searchParams.get(param);
}

function formatINR(n){
    return `₹${(+n||0).toLocaleString('en-IN')}`;
}

function logout(){
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'index.html';
}

function initPaymentPage(){
    const bookingId = qs('bookingId');
    const total = qs('total');
    const hotel = qs('hotel') || 'Selected Hotel';
    const checkIn = qs('checkIn') || '';
    const checkOut = qs('checkOut') || '';
    const preselected = qs('method');

    document.getElementById('hotelName').textContent = decodeURIComponent(hotel);
    document.getElementById('checkIn').textContent = checkIn;
    document.getElementById('checkOut').textContent = checkOut;
    document.getElementById('roomPrice').textContent = formatINR(total);

    const ci = new Date(checkIn);
    const co = new Date(checkOut);
    const nights = (co>ci) ? Math.ceil((co-ci)/(1000*60*60*24)) : 1;
    document.getElementById('nights').textContent = nights;
    document.getElementById('total').textContent = formatINR(total);

    // preselect and toggle UI sections
    if(preselected){
        const radio = document.querySelector(`input[name="paymentMethod"][value="${preselected}"]`);
        if(radio){ radio.checked = true; }
    }
    document.querySelectorAll('input[name="paymentMethod"]').forEach(r=>{
        r.addEventListener('change',()=>{
            const method = document.querySelector('input[name="paymentMethod"]:checked').value;
            document.getElementById('cardSection').style.display = (method==='debit_card'||method==='credit_card')? 'block':'none';
            document.getElementById('qrSection').style.display = (method==='qr')? 'block':'none';
        });
    });
    // trigger initial state
    const initMethod = document.querySelector('input[name="paymentMethod"]:checked').value;
    document.getElementById('cardSection').style.display = (initMethod==='debit_card'||initMethod==='credit_card')? 'block':'none';
    document.getElementById('qrSection').style.display = (initMethod==='qr')? 'block':'none';

    document.getElementById('payNowBtn').addEventListener('click', async ()=>{
        const method = document.querySelector('input[name="paymentMethod"]:checked').value;
        if(method==='cash'){
            return skipOrCash(bookingId, total);
        }

        const payload = buildPaymentPayload(bookingId, total, method);
        await createPayment(payload, true);
    });

    document.getElementById('skipBtn').addEventListener('click', ()=> skipOrCash(bookingId, total));
}

function buildPaymentPayload(bookingId, total, method){
    const payload = {
        booking: bookingId,
        amount: Number(total),
        paymentMethod: method==='qr' ? 'bank_transfer' : (method==='debit_card'?'debit_card':method),
        currency: 'INR'
    };
    if(method==='debit_card'||method==='credit_card'){
        const num = document.getElementById('cardNumber').value.replace(/\s+/g,'');
        const exp = document.getElementById('cardExpiry').value.split('/');
        payload.cardDetails = { last4: num.slice(-4), brand: 'card', expiryMonth: +exp[0]||0, expiryYear: 2000 + (+exp[1]||0) };
    }
    return payload;
}

async function createPayment(payload, completeImmediately){
    try{
        const token = localStorage.getItem('token');
        const res = await fetch('/api/payments',{
            method:'POST',
            headers:{ 'Content-Type':'application/json', ...(token?{Authorization:`Bearer ${token}`}:{}) },
            body: JSON.stringify(payload)
        });
        const data = await res.json();
        if(!res.ok){
            throw new Error(data.message||'Payment failed');
        }

        // optionally mark as completed to simulate success
        if(completeImmediately && data?.data?._id){
            await fetch(`/api/payments/${data.data._id}/status`,{
                method:'PUT',
                headers:{ 'Content-Type':'application/json', ...(token?{Authorization:`Bearer ${token}`}:{}) },
                body: JSON.stringify({ paymentStatus:'completed', transactionId: `TXN-${Date.now()}` })
            });
        }

        // Offer printable confirmation, then go to success page
        swalSuccess('Payment successful', 'Your booking is confirmed. You can print the confirmation now.');
        setTimeout(()=>{ printConfirmation({ bookingId: payload.booking, hotel, checkIn, checkOut, total }); }, 400);
        setTimeout(()=>{ window.location.href = 'booking-success.html'; }, 1800);
    }catch(err){
        swalError('Payment error', err.message);
    }
}

async function skipOrCash(bookingId, total){
    try{
        // Create pending/cash record for traceability
        const token = localStorage.getItem('token');
        await fetch('/api/payments',{
            method:'POST',
            headers:{ 'Content-Type':'application/json', ...(token?{Authorization:`Bearer ${token}`}:{}) },
            body: JSON.stringify({ booking: bookingId, amount: Number(total), paymentMethod:'cash', currency:'INR', description:'Pay at hotel' })
        });
    }catch(e){/* ignore */}
    swalInfo('Payment skipped', 'You chose to pay cash at check-in. You can print the booking confirmation.');
    setTimeout(()=>{ printConfirmation({ bookingId, hotel: document.getElementById('hotelName').textContent, checkIn: document.getElementById('checkIn').textContent, checkOut: document.getElementById('checkOut').textContent, total }); }, 400);
    setTimeout(()=>{ window.location.href = 'booking-success.html'; }, 1600);
}

function swalSuccess(t,m){ if(window.Swal){ Swal.fire({icon:'success',title:t,text:m}); } else { alert(`${t}: ${m}`); } }
function swalError(t,m){ if(window.Swal){ Swal.fire({icon:'error',title:t,text:m}); } else { alert(`${t}: ${m}`); } }
function swalInfo(t,m){ if(window.Swal){ Swal.fire({icon:'info',title:t,text:m}); } else { alert(`${t}: ${m}`); } }

document.addEventListener('DOMContentLoaded', initPaymentPage);

function printConfirmation({ bookingId, hotel, checkIn, checkOut, total }){
    const html = `
        <html>
        <head>
            <title>Booking Confirmation #${bookingId}</title>
            <style>
                body{ font-family: Arial, sans-serif; margin: 24px; }
                h1{ margin: 0 0 8px; }
                .card{ border:1px solid #ddd; border-radius:8px; padding:16px; margin-top:12px; }
                .row{ display:flex; justify-content:space-between; margin:6px 0; }
                .label{ color:#555; }
                .total{ font-weight:700; font-size:18px; }
            </style>
        </head>
        <body>
            <h1>Hotel Booking Confirmation</h1>
            <div class="card">
                <div class="row"><span class="label">Booking ID:</span> <span>#${bookingId}</span></div>
                <div class="row"><span class="label">Hotel:</span> <span>${decodeURIComponent(hotel||'')}</span></div>
                <div class="row"><span class="label">Check-in:</span> <span>${checkIn}</span></div>
                <div class="row"><span class="label">Check-out:</span> <span>${checkOut}</span></div>
                <div class="row total"><span>Total:</span> <span>${formatINR(total)}</span></div>
            </div>
            <p style="margin-top:12px">Thank you for your reservation. Please keep this confirmation for your records.</p>
        </body>
        </html>
    `;
    const w = window.open('', '_blank');
    w.document.write(html);
    w.document.close();
    w.focus();
    w.print();
    // After triggering print, show confirmation message on the original page
    try {
        swalSuccess('Booking Confirmed', 'Your reservation is confirmed.');
    } catch(e) {
        // fallback
        alert('Booking Confirmed');
    }
}


