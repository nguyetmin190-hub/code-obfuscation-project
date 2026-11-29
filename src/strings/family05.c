/*
 * family05.c - Chuong trinh Collatz (Day so 3n+1)
 * Tac gia: Tuong (family05)
 *
 * Mo ta:
 *   - Doc mot dong tu ban phim (stdin) bang fgets, doi sang so nguyen
 *     bang strtoll. Dong nhap phai la mot so nguyen thap phan duy nhat
 *     (cho phep khoang trang o dau va o cuoi); "1.5" hay "6abc" bi tu choi.
 *   - Lap theo quy tac Collatz cho den khi n = 1:
 *       n chan -> n = n / 2
 *       n le   -> n = 3*n + 1
 *   - Dem so buoc da thuc hien va in ket qua.
 *
 * Mien gia tri hop le cong bo:
 *   1 <= n <= 1,000,000,000 (10^9)
 *
 * An toan:
 *   - Kiem tra dong nhap bi cat (qua dai so voi bo dem).
 *   - Kiem tra tran so (overflow) truoc khi tinh 3*n + 1.
 *   - Gioi han so vong lap toi da (MAX_STEPS) vi day Collatz
 *     CHUA duoc chung minh la luon hoi tu voi moi so nguyen duong
 *     (day la gia thuyet toan hoc chua co loi giai tong quat).
 */

#include <stdio.h>
#include <stdlib.h>
#include <errno.h>
#include <ctype.h>
#include <string.h>
#include <limits.h>

static const unsigned char encoded_0[] = {154,154,154,135,228,239,242,232,233,224,135,243,245,238,233,239,135,228,232,235,235,230,243,253,135,143,193,198,202,206,203,222,151,146,142,135,154,154,154,173,167};
static const unsigned char encoded_1[] = {233,207,198,215,135,202,200,211,135,212,200,135,201,192,210,222,194,201,135,195,210,200,201,192,135,201,135,143,150,135,155,154,135,201,135,155,154,135,130,203,195,142,157,135,167};
static const unsigned char encoded_2[] = {235,232,238,157,135,227,210,135,203,206,194,210,135,201,207,198,215,135,204,207,200,201,192,135,207,200,215,135,203,194,137,135,241,210,206,135,203,200,201,192,135,201,207,198,215,135,202,200,211,135,212,200,135,201,192,210,222,194,201,137,173,167};
static const unsigned char encoded_3[] = {235,232,238,157,135,227,200,201,192,135,201,207,198,215,135,214,210,198,135,195,198,206,137,173,167};
static const unsigned char encoded_4[] = {235,232,238,157,135,227,210,135,203,206,194,210,135,201,207,198,215,135,204,207,200,201,192,135,207,200,215,135,203,194,137,135,241,210,206,135,203,200,201,192,135,201,207,198,215,135,202,200,211,135,212,200,135,201,192,210,222,194,201,137,173,167};
static const unsigned char encoded_5[] = {235,232,238,157,135,244,200,135,201,207,198,215,135,209,198,200,135,201,198,202,135,201,192,200,198,206,135,215,207,198,202,135,209,206,135,212,200,135,201,192,210,222,194,201,135,145,147,135,197,206,211,137,173,167};
static const unsigned char encoded_6[] = {235,232,238,157,135,227,210,135,203,206,194,210,135,201,207,198,215,135,204,207,200,201,192,135,207,200,215,135,203,194,137,135,241,210,206,135,203,200,201,192,135,201,207,198,215,135,202,200,211,135,212,200,135,201,192,210,222,194,201,137,173,167};
static const unsigned char encoded_7[] = {235,232,238,157,135,201,135,215,207,198,206,135,203,198,135,212,200,135,201,192,210,222,194,201,135,195,210,200,201,192,135,143,201,135,153,135,151,142,137,135,224,206,198,135,211,213,206,135,201,207,198,201,135,195,210,200,196,157,135,130,203,203,195,173,167};
static const unsigned char encoded_8[] = {235,232,238,157,135,201,135,209,210,200,211,135,214,210,198,135,192,206,200,206,135,207,198,201,135,196,207,200,135,215,207,194,215,135,143,211,200,206,135,195,198,135,130,203,195,142,137,173,167};
static const unsigned char encoded_9[] = {229,198,211,135,195,198,210,135,195,198,222,135,228,200,203,203,198,211,221,135,211,210,135,201,135,154,135,130,203,203,195,173,167};
static const unsigned char encoded_10[] = {228,230,233,239,135,229,230,232,157,135,241,210,200,211,135,214,210,198,135,192,206,200,206,135,207,198,201,135,130,195,135,197,210,200,196,135,203,198,215,137,135,227,210,201,192,135,211,206,201,207,135,211,200,198,201,137,173,167};
static const unsigned char encoded_11[] = {227,198,222,135,228,200,203,203,198,211,221,135,209,200,206,135,201,135,154,135,130,203,203,195,135,196,207,210,198,135,207,200,206,135,211,210,135,211,213,200,201,192,135,192,206,200,206,135,207,198,201,135,196,207,200,135,215,207,194,215,137,173,167};
static const unsigned char encoded_12[] = {235,232,238,157,135,247,207,198,211,135,207,206,194,201,135,201,192,210,222,135,196,200,135,211,213,198,201,135,212,200,135,204,207,206,135,211,206,201,207,135,148,141,201,140,150,135,211,198,206,135,197,210,200,196,135,130,203,203,195,137,173,167};
static const unsigned char encoded_13[] = {236,226,243,135,246,242,230,157,135,227,198,222,135,228,200,203,203,198,211,221,135,211,210,135,201,135,154,135,130,203,203,195,135,195,198,135,209,194,135,150,135,212,198,210,135,130,203,203,195,135,197,210,200,196,137,173,167};
static const unsigned char encoded_14[] = {228,239,242,232,233,224,135,243,245,238,233,239,135,236,226,243,135,243,239,242,228,135,243,239,230,233,239,135,228,232,233,224,137,173,167};
static const unsigned char *encoded_table[] = {encoded_0,encoded_1,encoded_2,encoded_3,encoded_4,encoded_5,encoded_6,encoded_7,encoded_8,encoded_9,encoded_10,encoded_11,encoded_12,encoded_13,encoded_14};
static const unsigned long encoded_sizes[] = {41,45,62,25,62,54,62,65,49,33,58,63,62,57,35};
static char decoded_table[15][65];
static int decoded_ready[15];
static const char *lab_string(unsigned index) {
    if (!decoded_ready[index]) {
        for (unsigned long i = 0; i < encoded_sizes[index]; i++) {
            decoded_table[index][i] = (char)(encoded_table[index][i] ^ 167);
        }
        decoded_ready[index] = 1;
    }
    return decoded_table[index];
}


#define N_MAX_INPUT 1000000000L  /* gioi han dau vao cong bo: 10^9 */
#define MAX_STEPS 100000          /* gioi han so buoc lap toi da */
#define BUF_SIZE 256              /* kich thuoc bo dem doc mot dong */

int main(void) {
    char buf[BUF_SIZE];
    char *end;
    long long n;

    printf(lab_string(0));
    printf(lab_string(1), N_MAX_INPUT);

    if (fgets(buf, sizeof(buf), stdin) == NULL) {
        fprintf(stderr, lab_string(2));
        return 1;
    }

    /* Dong bi cat: bo dem day ma khong gap ky tu xuong dong */
    if (strchr(buf, '\n') == NULL && strlen(buf) == sizeof(buf) - 1) {
        fprintf(stderr, lab_string(3));
        return 1;
    }

    errno = 0;
    n = strtoll(buf, &end, 10);

    if (end == buf) {
        /* khong doc duoc chu so nao */
        fprintf(stderr, lab_string(4));
        return 1;
    }

    if (errno == ERANGE) {
        fprintf(stderr, lab_string(5));
        return 1;
    }

    /* bo qua khoang trang sau so; con ky tu khac thi bao loi */
    while (*end != '\0' && isspace((unsigned char)*end)) {
        end++;
    }
    if (*end != '\0') {
        fprintf(stderr, lab_string(6));
        return 1;
    }

    if (n <= 0) {
        fprintf(stderr, lab_string(7), n);
        return 1;
    }

    if (n > N_MAX_INPUT) {
        fprintf(stderr, lab_string(8), N_MAX_INPUT);
        return 1;
    }

    long long steps = 0;
    long long current = n;

    printf(lab_string(9), n);

    while (current != 1) {
        if (steps >= MAX_STEPS) {
            fprintf(stderr, lab_string(10), MAX_STEPS);
            fprintf(stderr, lab_string(11), n);
            return 2;
        }

        if (current % 2 == 0) {
            /* nhanh chan */
            current = current / 2;
        } else {
            /* nhanh le: kiem tra tran truoc khi tinh 3*n + 1 */
            if (current > (LLONG_MAX - 1) / 3) {
                fprintf(stderr, lab_string(12), steps);
                return 3;
            }
            current = 3 * current + 1;
        }

        steps = steps + 1;
    }

    printf(lab_string(13), n, steps);
    printf(lab_string(14));

    return 0;
}